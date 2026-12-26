/*!
 * SF2e Summons
 * 2026 https://github.com/brunocalado
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License version 3.
 */

import { SUMMONS, isMinion } from "./catalogue.js";
import { MODULE_ID, SYSTEM_ID, TOOLKIT_ID } from "./constants.js";

/**
 * How long a card's effect lasts, from the text the system has for its spell.
 * @returns {{duration: object, until: number|null, advised: boolean|undefined}} `until`: the world time of
 *          its maximum, or null when nothing limits it. `advised`: that maximum is the general rule's.
 */
function lifespan({ item, row, rank }) {
  const { value, sustained } = row.lasts?.(rank) ?? item.system.duration;
  const [, amount, unit] = /(\d+) (round|minute|hour)s?$/.exec(value) ?? [];
  const toTurnEnd = { value: 1, unit: "rounds", expiry: "turn-end", sustained };
  if ( sustained && (!value || (unit === "minute")) ) {
    // With no limit in its text, a spell can be sustained for ten minutes (Player Core, "Sustain"). That one is
    // said and not enforced
    const minutes = unit ? Number(amount) : 10;
    return { duration: toTurnEnd, until: game.time.worldTime + (minutes * 60), advised: !unit };
  }
  if ( !sustained && unit ) {
    return { duration: { value: Number(amount), unit: `${unit}s`, expiry: "turn-start", sustained }, until: null };
  }
  if ( value === "until the end of your next turn" ) return { duration: toTurnEnd, until: null };
  if ( ["unlimited", "until your next daily preparations"].includes(value) ) {
    return { duration: { value: -1, unit: "unlimited", expiry: null, sustained }, until: null };
  }
  throw new Error(`${item.name}: cannot read the duration "${value}"`);
}

/**
 * The effect on the summoner that stands for what a card brought. The system or `endWithTurn` ends it, and
 * its owner may remove it; the creature follows it.
 */
export function effectData(card, { _id, message, source, creature }) {
  const { item, row, summoner, rank } = card;
  const { duration, until, advised = false } = lifespan(card);
  const note = row.note?.(rank);
  const name = row.title ? game.i18n.localize(`SF2ESUMMONS.Body.${row.title}`)
    : creature === item.name ? creature : `${item.name}: ${creature}`;
  return {
    _id, type: "effect", name, img: row.img ?? item.img,
    system: {
      description: { value: note ? `<p>${game.i18n.localize(`SF2ESUMMONS.Note.${note}`)}</p>` : "" },
      tokenIcon: { show: true },
      level: { value: rank ?? summoner.level },
      duration,
      context: {
        origin: { actor: summoner.uuid, token: null, item: null, spellcasting: null, rollOptions: [] },
        target: null, roll: null
      }
    },
    flags: { [MODULE_ID]: { source, message, rank, until, advised } }
  };
}

/**
 * The effects on the summoner that came from one spell or item. What is on the map is always read from the
 * documents: a list in memory would be lost when the GM reloads, and wrong when a second GM takes over.
 */
export function runningOf(source, summoner) {
  return summoner.itemTypes.effect.filter(e => e.flags[MODULE_ID]?.source === source);
}

/** The tokens that belong to some effects, on every scene. */
export function tokensOf(effects) {
  const uuids = new Set(effects.map(e => e.uuid));
  return game.scenes.contents.flatMap(s => s.tokens.filter(t => uuids.has(t.flags[MODULE_ID]?.effect)));
}

/**
 * Whether the GM's client brought a token for a summoner. A token's owner can write everything in it, even who
 * else owns it, so what it says is believed only when it is on the summoner's own list.
 */
export function isFrom(token, summoner) {
  return (token.flags[MODULE_ID]?.summoner === summoner.uuid)
    && !!summoner.flags?.[MODULE_ID]?.tokens?.includes(token.id);
}

/** Put tokens on their summoner's list, and take off it those that have left the map. */
export function remember(summoner, ids) {
  const listed = summoner.flags[MODULE_ID]?.tokens ?? [];
  const standing = listed.filter(id => game.scenes.some(s => s.tokens.has(id)));
  return summoner.setFlag(MODULE_ID, "tokens", [...standing, ...ids]);
}

/** The tokens a summoner has from one spell or item, on every scene. */
export function tokensFrom(source, summoner) {
  return game.scenes.contents.flatMap(s => s.tokens.filter(t => {
    return isFrom(t, summoner) && (t.flags[MODULE_ID].source === source);
  }));
}

/** The effect of a spell still in progress. Chat flags are the author's to write, so any uuid may come in. */
export function runningEffect(uuid) {
  const effect = uuid ? fromUuidSync(uuid) : null;
  return effect?.flags?.[MODULE_ID]?.message ? effect : null;
}

/**
 * What starts an effect's time again. The system would end it by comparing initiatives in the combat on this
 * client's screen, and it may be on no screen, or not have begun when the spell was cast. So `endWithTurn` ends
 * it, and the time added here keeps the system from doing so first. In a fight that takes a round more: when the
 * summoner is the last to act, the end of the turn is also the end of the round, and time moves on with it.
 */
export function renewal(summoner) {
  const combatant = game.combats.filter(c => c.started).flatMap(c => c.combatants.contents)
    .find(c => c.actor?.uuid === summoner.uuid);
  return {
    "system.start.value": game.time.worldTime + 1 + (combatant ? CONFIG.time.roundTime : 0),
    [`flags.${MODULE_ID}.turn`]: combatant
      ? { encounter: combatant.parent.id, round: combatant.flags[SYSTEM_ID].roundOfLastTurn } : null
  };
}

/** What lasts until the end of a turn ends with it, unless it began or was Sustained in this same turn. */
export async function endWithTurn({ actor, flags }, encounter) {
  const over = actor?.itemTypes.effect.filter(e => {
    const { message, turn } = e.flags[MODULE_ID] ?? {};
    if ( !message || (e.system.duration.expiry !== "turn-end") ) return false;
    return (turn?.encounter !== encounter.id) || (turn.round !== flags[SYSTEM_ID].roundOfLastTurnEnd);
  }) ?? [];
  if ( over.length ) await actor.deleteEmbeddedDocuments("Item", over.map(e => e.id));
}

/** How many rounds a spell can still be sustained for, or null when nothing limits it. */
function roundsLeft(effect) {
  const { until } = effect.flags[MODULE_ID];
  return until === null ? null : Math.max(0, Math.ceil((until - game.time.worldTime) / CONFIG.time.roundTime));
}

/** Whether an effect outlasts the turn its summoner is in, or was last in, with nothing more done for it. */
function isRenewed(effect) {
  if ( effect.system.duration.expiry !== "turn-end" ) return true;
  const { turn } = effect.flags[MODULE_ID];
  const encounter = game.combats.get(turn?.encounter);
  const combatant = encounter?.combatants.find(c => c.actor?.uuid === effect.actor.uuid);
  if ( !combatant ) return false;
  // The system writes the flag just after a turn starts, and whoever asks at that moment would read the turn before
  const round = encounter.combatant === combatant ? encounter.round : combatant.flags[SYSTEM_ID].roundOfLastTurn;
  return turn.round === round;
}

/** What a summoner has on the map, one entry for each effect. */
export function listOf(summoner) {
  return summoner.itemTypes.effect.filter(e => e.flags[MODULE_ID]?.message).map(effect => ({
    effect: effect.uuid, tokens: tokensOf([effect]).map(t => t.uuid),
    sustained: effect.system.duration.sustained, renewed: isRenewed(effect), rounds: roundsLeft(effect)
  }));
}

/**
 * Renew the spell until the end of the summoner's next turn, as far as its own maximum allows. Past the
 * general ten minutes it says so and goes on, because the table may allow more.
 * @returns {Promise<boolean>} False when it has reached that maximum.
 */
export async function sustain(effect) {
  const { until, advised, sustained = 0 } = effect.flags[MODULE_ID];
  const now = game.time.worldTime;
  const isOver = (until !== null) && (now >= until);
  if ( isOver && !advised ) {
    ui.notifications.warn("SF2ESUMMONS.Reminder.Over", { format: { effect: effect.name } });
    return false;
  }
  const last = !advised && (until !== null) && (now + CONFIG.time.roundTime >= until);
  const change = last ? {
    "system.start": {
      value: now,
      // A client that views another scene has no combatant to read
      initiative: effect.actor.combatant?.initiative ?? effect.system.start.initiative
    },
    // The tenth round of a one-minute spell ends as the summoner's next turn starts, not as it ends
    "system.duration.expiry": "turn-start"
  } : { ...renewal(effect.actor), "system.duration.expiry": "turn-end" };
  await effect.update({ ...change, [`flags.${MODULE_ID}.sustained`]: sustained + 1 });
  const format = { effect: effect.name };
  if ( isOver ) ui.notifications.warn("SF2ESUMMONS.Reminder.PastTen", { format });
  else ui.notifications.info(`SF2ESUMMONS.Reminder.${last ? "Last" : "Sustained"}`, { format });
  return true;
}

/** At the start of a turn, whisper to whoever owns the summoner which spells are about to end. */
export async function remind(combatant) {
  const { actor } = combatant;
  const effects = actor.itemTypes.effect.filter(e => {
    return e.flags[MODULE_ID]?.message && e.system.duration.sustained && !e.isExpired;
  });
  if ( !effects.length ) return;
  const whisper = game.users.filter(u => actor.testUserPermission(u, "OWNER")).map(u => u.id);
  const speaker = ChatMessage.implementation.getSpeaker({ actor, token: combatant.token });
  const { title } = game.modules.get(MODULE_ID);
  await ChatMessage.implementation.createDocuments(await Promise.all(effects.map(async effect => {
    const { rank, source, sustained = 0 } = effect.flags[MODULE_ID];
    const rounds = roundsLeft(effect);
    const row = SUMMONS[source];
    // The shared card of the SF2e modules. Its buttons get their work in `onRenderReminder`
    const content = await foundry.applications.handlebars.renderTemplate(
      `modules/${TOOLKIT_ID}/templates/sf2e-design/chat-card.hbs`, {
        module: MODULE_ID,
        source: title,
        kind: game.i18n.localize("SF2ESUMMONS.Reminder.Kind"),
        img: effect.img,
        title: effect.name,
        subtitle: game.i18n.localize("SF2ESUMMONS.Reminder.Ends"),
        rows: rounds === null ? [] : [{ label: game.i18n.localize("SF2ESUMMONS.Reminder.Rounds"), value: rounds }],
        text: row && isMinion(row) ? game.i18n.localize("SF2ESUMMONS.Reminder.Rules", { rank }) : null,
        actions: [
          { action: "sustain", label: game.i18n.localize("SF2ESUMMONS.Reminder.Sustain"), primary: true },
          { action: "dismiss", label: game.i18n.localize("SF2ESUMMONS.Reminder.Dismiss") }
        ]
      });
    return { speaker, whisper, content, flags: { [MODULE_ID]: { remind: effect.uuid, sustained } } };
  })));
}

const REMINDER_ACTIONS = { sustain, dismiss: effect => effect.delete() };

/**
 * What was answered is read from the effect at each draw, because the message is the GM's and the player who
 * clicks cannot write on it. It counts the times Sustained and not the world time, which stands still between
 * a fight and the next one.
 */
export function onRenderReminder(message, html) {
  const { remind: uuid, sustained } = message.flags[MODULE_ID] ?? {};
  if ( !uuid ) return;
  const current = runningEffect(uuid);
  const isSustained = current?.flags[MODULE_ID].sustained > sustained;
  for ( const button of html.querySelectorAll(".sf-card-actions [data-action]") ) {
    const isAnswered = isSustained && (button.dataset.action === "sustain");
    button.disabled = !current || isAnswered;
    if ( isAnswered ) button.textContent = game.i18n.localize("SF2ESUMMONS.Reminder.Done");
    button.addEventListener("click", () => {
      const effect = runningEffect(uuid);
      if ( effect ) REMINDER_ACTIONS[button.dataset.action]?.(effect);
      else ui.notifications.info("SF2ESUMMONS.Reminder.Gone", { localize: true });
    });
  }
}

/** What lasts until the daily preparations ends with a rest. Runs only for the user who pressed the button. */
export function onRest(actor) {
  const ids = actor.itemTypes.effect.filter(e => SUMMONS[e.flags[MODULE_ID]?.source]?.daily).map(e => e.id);
  if ( ids.length ) actor.deleteEmbeddedDocuments("Item", ids);
}

/** Whether a creature is at 0 HP, or a vehicle is broken. What has no HP at all is neither. */
function isDown(actor) {
  const { value, max } = actor?.hitPoints ?? {};
  const least = actor?.isOfType("vehicle") ? actor.system.attributes.hp.brokenThreshold : 0;
  return (value <= least) && (max > 0);
}

/** A summoned creature that drops to 0 HP is banished. */
export function onUpdateActor(actor) {
  if ( actor.token?.flags[MODULE_ID]?.effect && isDown(actor) ) sweep();
}

/** Delete the creatures whose spell has ended or that are down, and the spells whose creatures are all gone. */
async function clear() {
  if ( !game.user.isActiveGM ) return;
  const operations = [];
  const kept = new Set();
  const actors = new Set(game.actors);
  for ( const scene of game.scenes ) {
    const ids = [];
    for ( const token of scene.tokens ) {
      const effect = token.flags[MODULE_ID]?.effect;
      if ( effect && (!fromUuidSync(effect) || isDown(token.actor)) ) {
        ids.push(token.id);
        continue;
      }
      if ( effect ) kept.add(effect);
      if ( !token.actorLink && token.actor ) actors.add(token.actor);
    }
    if ( ids.length ) operations.push({ action: "delete", documentName: "Token", parent: scene, ids });
  }
  for ( const actor of actors ) {
    const ids = actor.items.filter(i => i.flags[MODULE_ID]?.message && !kept.has(i.uuid)).map(i => i.id);
    if ( ids.length ) operations.push({ action: "delete", documentName: "Item", parent: actor, ids });
  }
  if ( operations.length ) await foundry.documents.modifyBatch(operations);
}

// One at a time: a second pass that starts before the first is answered would delete the same documents
const queue = new foundry.utils.Semaphore(1);

/** Debounced, so that a batch still being applied is never seen half done. */
export const sweep = foundry.utils.debounce(() => queue.add(clear), 100);

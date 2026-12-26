/*!
 * SF2e Summons
 * 2026 https://github.com/brunocalado
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License version 3.
 */

import { MODULE_ID, TOOLKIT_ID } from "./constants.js";
import { body, candidates, firstRank } from "./candidates.js";
import { readCard, readPlan, standing } from "./card.js";
import { CARRIERS, ensureCarriers } from "./carriers.js";
import { countOf, isMinion } from "./catalogue.js";
import { COMPANION_RANGE, companionTokens, isCompanion } from "./companions.js";
import { placementError } from "./helpers.js";
import { effectData, isFrom, remember, renewal, runningOf, tokensFrom, tokensOf } from "./lifetime.js";

/** Requests being carried out, by message id: a second one for the same card gets the first's answer. */
const inFlight = new Map();

/** One creation at a time: two cards judged together would both find room for a fourth minion. */
const creations = new foundry.utils.Semaphore(1);

/** What the GM was asked to allow, by casting: the list and the summon are two requests for one dialog. */
const confirmations = new Map();

function refuse(reason) {
  throw new Error(`SF2ESUMMONS.Error.${reason}`);
}

/**
 * Rebuild the request from the documents and refuse what the asker may not do. Any player can call a
 * query with any payload, so the payload only names the card, or for a plan the item, rank and token.
 * @param {object} request
 * @param {string} [request.message]   The id of the chat message.
 * @param {object} [request.plan]      What `readPlan` takes. Nothing is ever created from it.
 * @param {User} user                  The asker, as supplied by the server.
 */
function judge({ message: id, plan }, user) {
  if ( !game.user.isActiveGM ) refuse("NoGM");
  const message = game.messages.get(id);
  if ( !plan && !(message && ((message.author === user) || user.isGM)) ) refuse("NotYourCard");
  const card = plan ? readPlan(plan) : readCard(message);
  if ( !card ) refuse("NotACard");
  const { row, token, summoner, item, isSpell, rank, highest } = card;
  if ( row.ally && !user.isGM ) refuse("NotYourCard");
  if ( !token ) refuse("NoToken");
  if ( !summoner.testUserPermission(user, "OWNER") || (item.actor !== summoner) ) refuse("NotYourCharacter");

  // The author of a card can forge its rank, so the spellcasting entry on the sheet is the ceiling. Where
  // there is none, `confirm` asks the GM, but not for a spell that nobody has cast yet
  if ( plan && card.unproven ) refuse("BadRank");
  if ( isSpell && (!Number.isInteger(rank) || (rank < 1) || (rank > (highest ?? 10))) ) refuse("BadRank");
  return { ...card, user };
}

/**
 * Have the GM allow a casting whose rank the sheet cannot prove. The answer holds for this rank of this
 * spell only, because the author can still change the card after it.
 */
async function confirm({ message, user, summoner, source, rank, tradition, unproven }) {
  if ( !unproven || user.isGM ) return;
  const key = [message.id, source, rank, tradition].join("|");
  if ( !confirmations.has(key) ) {
    const spell = fromUuidSync(source).name;  // The name on the card is the player's to write
    const { escapeHTML } = foundry.utils;
    const content = game.i18n.localize("SF2ESUMMONS.Confirm.Content", { rank, spell: escapeHTML(spell),
      user: escapeHTML(user.name), character: escapeHTML(summoner.name) });
    confirmations.set(key, foundry.applications.api.DialogV2.confirm({
      classes: [MODULE_ID, TOOLKIT_ID, "sf-window", "themed", "theme-dark"],
      window: { title: game.i18n.localize("SF2ESUMMONS.Confirm.Title", { spell, rank }) },
      content: `<p>${content}</p>`,
      yes: { label: "SF2ESUMMONS.Confirm.Allow", icon: "", class: "sf-btn is-primary" },
      no: { label: "SF2ESUMMONS.Confirm.Refuse", icon: "", class: "sf-btn" }
    }));
  }
  if ( await confirmations.get(key) ) return;
  confirmations.delete(key);  // The button is still on the card, and may ask again
  refuse("Declined");
}

/** Refuse what is over a limit: a fifth minion, wherever the other four are, or one too many of a spell. */
function checkLimits({ row, source, summoner }) {
  if ( row.limit ) {
    const standing = tokensFrom(row.joins ?? source, summoner).length;
    if ( standing + countOf(row) > row.limit(summoner) ) refuse(row.joins ? "MineLimit" : "Limit");
  }
  if ( isMinion(row) ) checkMinions(summoner);
}

function checkMinions(summoner) {
  const minions = game.scenes.contents.flatMap(s => s.tokens.filter(t => {
    return isFrom(t, summoner) && t.actor?.system.traits?.value.includes("minion");
  }));
  if ( minions.length >= 4 ) refuse("FourMinions");
}

/** Answer what is already there, or null when the card may bring something. */
function previousResult(card) {
  if ( card.row.joins ) return null;  // Its card brings another every time
  const effect = standing(card);
  if ( effect ) {
    // The one the summoner can have at a time came from another card
    if ( effect.flags[MODULE_ID].message !== card.message?.id ) refuse("AlreadyPlaced");
    return { effect: effect.uuid, tokens: tokensOf([effect]).map(t => t.uuid) };
  }
  // A spell was spent, and only a GM may undo a mistake by using its card again
  if ( card.isSpell && card.message?.flags[MODULE_ID]?.effect && !card.user.isGM ) refuse("Used");
  return null;
}

async function request(card, choice, positions) {
  const previous = previousResult(card);
  if ( previous ) return previous;
  await confirm(card);
  // Asked again in its turn, because another card may just have brought the one the summoner can have
  return creations.add(() => previousResult(card) ?? create(card, choice, positions));
}

/** Refuse what may not come or may not stand there. Creates nothing. */
async function prepare(card, choice, positions) {
  const { row, token: summonerToken } = card;
  const scene = summonerToken.parent;
  checkLimits(card);

  if ( !(await candidates(card)).some(c => c.value === choice) ) refuse("BadCreature");
  if ( !Array.isArray(positions) || (positions.length !== countOf(row, choice)) ) refuse("BadNumber");
  if ( card.range === null ) refuse("NoRange");

  const creature = await body(card, choice);
  const placed = [];
  for ( const position of positions ) {
    const { x, y, elevation } = position ?? {};
    if ( ![x, y, elevation].every(Number.isFinite) || !scene.dimensions.rect.contains(x, y) ) refuse("OutsideScene");
    const token = await creature.getTokenDocument({ x, y, elevation, level: summonerToken.level }, { parent: scene });
    const error = placementError(token, card, placed);
    if ( error ) throw new Error(error);
    placed.push(token);
  }
  return { creature, placed };
}

/**
 * Track the effects of the tokens that are on the scene. The token drafted to be sent to the server has put its
 * own copies in the system's tracker first, and the system keeps those. Deleting the creature does not take them
 * out, and every refresh after that fails on them, so no other effect in the world expires.
 */
function track(tokens) {
  const tracker = game.pf2e.effectTracker;
  for ( const token of tokens ) {
    for ( const drafted of tracker.effects.filter(e => e.actor.token?.id === token.id) ) tracker.unregister(drafted);
    for ( const effect of token.actor.itemTypes.effect ) tracker.register(effect);
  }
}

async function create(card, choice, positions) {
  const { message, source, row, token: summonerToken, summoner } = card;
  const scene = summonerToken.parent;
  const { creature, placed } = await prepare(card, choice, positions);

  await ensureCarriers();
  const origin = row.joins ?? source;
  const joined = row.joins ? runningOf(origin, summoner)[0] : null;
  const effectId = joined?.id ?? foundry.utils.randomID();
  const effectUuid = `${summoner.uuid}.Item.${effectId}`;

  const { type, name, img, system, items, effects, flags } = creature.toObject();
  const traits = isMinion(row) ? (row.build ? ["minion"] : ["summoned", "minion"]) : [];
  system.traits.value = Array.from(new Set([...system.traits.value, ...traits]));
  // A hazard is on nobody's side, and what one brings keeps the side it has in its own book
  if ( (type === "npc") && summoner.isOfType("creature") ) system.details.alliance = summoner.alliance;
  // The bestiaries hide the name and the bars, which is right for an enemy and leaves a player with several
  // summons unable to tell them apart
  const { OWNER_HOVER } = CONST.TOKEN_DISPLAY_MODES;
  const shown = row.build ? {} : { displayName: OWNER_HOVER, displayBars: OWNER_HOVER };
  const tokens = placed.map(document => {
    const token = document.toObject();
    // No bestiary ships a token picture, so the token would be the same silhouette as every unset one
    const bare = !row.build && (token.texture.src === CONST.DEFAULT_TOKEN);
    return Object.assign(token, shown, bare ? { texture: { ...token.texture, src: img } } : {}, {
      _id: foundry.utils.randomID(), actorId: CARRIERS[type], actorLink: false,
      delta: { name, img, system, items, effects, flags, ownership: { ...summoner.ownership } },
      flags: { ...token.flags,
        [MODULE_ID]: { ...(row.free ? {} : { effect: effectUuid }), source: origin, summoner: summoner.uuid } }
    });
  });
  // First, so that none is ever on the map without being on the list
  await remember(summoner, tokens.map(t => t._id));
  if ( row.free ) {
    const created = await scene.createEmbeddedDocuments("Token", tokens, { keepId: true });
    track(created);
    if ( created.length === tokens.length ) return { effect: null, tokens: created.map(t => t.uuid) };
    await scene.deleteEmbeddedDocuments("Token", created.map(t => t.id));
    refuse("NotCreated");
  }

  const before = message.flags[MODULE_ID]?.effect ?? null;
  const effect = effectData(card, { _id: effectId, message: message.id, source: origin, creature: name });

  const operations = [
    { action: "create", documentName: "Token", parent: scene, keepId: true, data: tokens },
    { action: "update", documentName: "ChatMessage",
      updates: [{ _id: message.id, [`flags.${MODULE_ID}.effect`]: effectUuid }] }
  ];
  if ( !joined ) {
    operations.unshift({ action: "create", documentName: "Item", parent: summoner, keepId: true, data: [effect] });
  }
  const replaced = row.replaces ? runningOf(source, summoner) : [];
  if ( replaced.length ) {
    operations.push({ action: "delete", documentName: "Item", parent: summoner, ids: replaced.map(e => e.id) });
  }
  await foundry.documents.modifyBatch(operations);

  // A refused batch does not throw, and a document invalid on this client is dropped from it in silence
  const created = tokens.map(t => scene.tokens.get(t._id)).filter(t => t);
  const running = summoner.items.get(effectId);
  track(created);
  if ( (created.length < tokens.length) || !running ) {
    await scene.deleteEmbeddedDocuments("Token", created.map(t => t.id));
    if ( !joined ) await running?.delete();
    if ( message.flags[MODULE_ID]?.effect !== before ) await message.setFlag(MODULE_ID, "effect", before);
    refuse("NotCreated");
  }
  // Not in the data above, because the system writes the start of a new effect itself
  if ( !joined && (running.system.duration.expiry === "turn-end") ) await running.update(renewal(summoner));
  return { effect: effectUuid, tokens: created.map(t => t.uuid) };
}

/** Query: the creatures the card may bring, and for an empty list the first rank that has any. */
export async function onCandidates({ message, plan }, { user }) {
  const card = judge({ message, plan }, user);
  checkLimits(card);
  await confirm(card);
  const creatures = await candidates(card);
  return { creatures, first: creatures.length ? null : await firstRank(card) };
}

/** Query: bring what was chosen. Nothing may be awaited before `inFlight` holds the request. */
export async function onSummon({ message, choice, positions }, { user }) {
  const card = judge({ message }, user);
  const running = inFlight.get(message);
  if ( running ) return running;
  const promise = request(card, choice, positions).finally(() => inFlight.delete(message));
  inFlight.set(message, promise);
  return promise;
}

/** Query: refuse what `onSummon` would refuse if the plan were carried out now. */
export async function onCheck({ plan }, { user }) {
  const card = judge({ plan: plan ?? {} }, user);
  previousResult(card);
  await prepare(card, plan.choice, plan.positions);
}

/** Query: remove one token of several, which deleting their effect cannot do. */
export async function onRemove({ token: uuid }, { user }) {
  if ( !game.user.isActiveGM ) refuse("NoGM");
  const token = fromUuidSync(uuid);
  const flags = token?.flags[MODULE_ID];
  // The owner of a token can write our flags on it, so only our carriers and companions may go
  const isOurs = flags && (Object.values(CARRIERS).includes(token.actorId) || isCompanion(token.actor));
  if ( !isOurs ) refuse("NothingNear");
  // A companion's master may be gone, or somebody else's
  const owned = isCompanion(token.actor) ? token.actor : fromUuidSync(flags.summoner);
  if ( !owned?.testUserPermission(user, "OWNER") ) refuse("NotYourCharacter");
  await token.delete();
}

/** Query: put a player's own familiar, pet or drone on the map, next to its master. */
export async function onCompanion({ actor: actorUuid, master: masterUuid, position }, { user }) {
  if ( !game.user.isActiveGM ) refuse("NoGM");
  const actor = fromUuidSync(actorUuid);
  if ( !isCompanion(actor) ) refuse("NotACompanion");
  const master = fromUuidSync(masterUuid);
  const character = master?.actor;
  if ( !character?.isOfType("character") ) refuse("NoMaster");
  if ( ![actor, character].every(a => a.testUserPermission(user, "OWNER")) ) refuse("NotYourCharacter");
  if ( actor.isOfType("familiar") && (actor.master !== character) ) refuse("NoMaster");
  const { x, y, elevation } = position ?? {};
  const scene = master.parent;
  if ( ![x, y, elevation].every(Number.isFinite) || !scene.dimensions.rect.contains(x, y) ) refuse("OutsideScene");

  return creations.add(async () => {
    if ( companionTokens(actor).length ) refuse("AlreadyPlaced");
    const token = await actor.getTokenDocument({ x, y, elevation, level: master.level, actorLink: true },
      { parent: scene });
    const error = placementError(token, { token: master, range: COMPANION_RANGE, row: {} });
    if ( error ) throw new Error(error);
    checkMinions(character);
    // Without an `effect` in the flags, nothing but its owner takes it off the map
    const data = token.toObject();
    data.flags[MODULE_ID] = { summoner: character.uuid };
    const [created] = await scene.createEmbeddedDocuments("Token", [data]);
    if ( !created ) refuse("NotCreated");
    await remember(character, [created.id]);
    return { token: created.uuid };
  });
}

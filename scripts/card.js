/*!
 * SF2e Summons
 * 2026 https://github.com/brunocalado
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License version 3.
 */

import { MODULE_ID, SYSTEM_ID } from "./constants.js";
import { SUMMONS, SUMMON_LEVEL, sourceOf } from "./catalogue.js";
import { runningEffect, runningOf, tokensFrom } from "./lifetime.js";
import { place } from "./placement.js";
import { SummonPicker } from "./picker.js";

/** Whose card it is and of which item, or null when it is not the card of a summoner's own item. */
export function readOrigin(message) {
  const origin = message.flags[SYSTEM_ID]?.origin;
  const item = message.item;  // A spell is already at the rank cast
  if ( !origin || !item ) return null;
  const token = message.token;
  const summoner = token?.actor ?? null;
  if ( token && (origin.actor !== summoner?.uuid) ) return null;
  return { message, origin, item, source: sourceOf(item), token, summoner };
}

/**
 * Read a chat card into a request. The player's client calls this to open the picker, the GM's client
 * to judge. The flags were written by the player's client, so nothing here is trusted on its own.
 * @param {ChatMessage} message
 * @returns {object|null} Null when the card is not one of ours. `token` is null when the caster had no
 *                        token on the scene. `highest`: the highest rank its spellcasting entry casts,
 *                        or null when the sheet cannot tell, and then the GM must confirm the rank.
 *                        An item that is not a spell has no rank and nothing to confirm.
 */
export function readCard(message) {
  const read = readOrigin(message);
  if ( !read ) return null;
  const { origin, ...rest } = read;
  const card = describe({ ...rest, rank: origin.castRank, casting: message.flags[SYSTEM_ID].casting });
  return card && { ...card, cast: !!origin.rollOptions?.includes("origin:action:slug:cast-a-spell") };
}

/**
 * Read a plan into the same request as `readCard`, before there is a card. It too comes from a player's
 * client.
 * @param {{item: string, rank: number|null, token: string}} plan
 */
export function readPlan({ item: itemUuid, rank, token: tokenUuid }) {
  const item = fromUuidSync(itemUuid);
  const token = fromUuidSync(tokenUuid);
  if ( (item?.documentName !== "Item") || !item.actor ) return null;
  return describe({
    item: item.isOfType("spell") ? item.loadVariant({ castRank: rank }) ?? item : item, source: sourceOf(item), rank,
    token: token?.documentName === "Token" ? token : null, summoner: token?.actor ?? null
  });
}

function describe({ message, item, source, token, summoner, rank, casting }) {
  let row = SUMMONS[source];
  if ( row?.as ) {
    source = row.as;
    row = SUMMONS[source];
    item = item.actor.items.find(i => i._stats.compendiumSource === source);
  }
  if ( !row || !item ) return null;
  // A gem, chip or wand may be gone from the sheet by now, and only a `SpellcastingEntryPF2e` has
  // `highestRank`: an item's own casting ability and Trick Magic Item have none
  const entry = item.spellcasting;
  const highest = !casting?.embeddedSpell && Number.isInteger(entry?.highestRank) ? entry.highestRank : null;
  const isSpell = item.isOfType("spell");
  return { message, row, source, item, token, summoner, isSpell, rank: isSpell ? rank : null, highest,
    unproven: isSpell && (highest === null), range: row.within ?? item.range?.max ?? null,
    tradition: entry?.tradition ?? casting?.tradition ?? null };
}

/**
 * The effect of what a card brought, or null when nothing of it is left. What a summoner has one of at a
 * time may have come from another card.
 */
export function standing({ message, row, source, summoner }) {
  if ( row.single || row.joins ) return (summoner && runningOf(row.joins ?? source, summoner)[0]) ?? null;
  return runningEffect(message?.flags[MODULE_ID]?.effect);
}

/** Send a request to the active GM's client. What it refuses comes back as a localization key. */
export async function ask(name, card, data) {
  const gm = game.users.activeGM;
  if ( !gm ) throw new Error("SF2ESUMMONS.Error.NoGM");
  if ( !game.user.hasPermission("QUERY_USER") ) throw new Error("SF2ESUMMONS.Error.NoPermission");
  // The GM may have a dialog to answer. The notice waits a second, because a casting the GM has already
  // allowed is answered at once
  const confirmed = card.unproven && !game.user.isGM;
  let notice;
  const timer = confirmed && setTimeout(() => {
    notice = ui.notifications.info("SF2ESUMMONS.Card.Waiting",
      { format: { spell: card.item.name }, permanent: true });
  }, 1000);
  try {
    return await gm.query(`${MODULE_ID}.${name}`, data, { timeout: confirmed ? 120_000 : 10_000 });
  } catch(error) {
    if ( error.message.startsWith("SF2ESUMMONS.") ) throw error;
    // A timeout, a GM who left, or a failure on the GM's side. The card can be used again
    throw new Error("SF2ESUMMONS.Error.NoAnswer", { cause: error });
  } finally {
    clearTimeout(timer);
    notice?.remove();
  }
}

/** Why the list is empty, and from which rank it is not. */
function emptyReason({ row, rank }, first) {
  const traits = row.pick.map(trait => game.i18n.localize(CONFIG.PF2E.creatureTraits[trait]));
  const data = { first, level: SUMMON_LEVEL[rank],
    traits: game.i18n.getListFormatter({ type: "disjunction" }).format(traits) };
  const reason = game.i18n.localize("SF2ESUMMONS.Picker.Empty", data);
  return first ? `${reason} ${game.i18n.localize("SF2ESUMMONS.Picker.First", data)}` : reason;
}

/** Do what a button asks, and tell the user why when it is refused. */
export async function attempt(item, action) {
  try {
    await action();
  } catch(error) {
    if ( !error.message.startsWith("SF2ESUMMONS.") ) throw error;
    if ( error.cause ) console.error(error.cause);
    ui.notifications.warn(game.i18n.localize(error.message, { spell: item.name }));
  }
}

/** Put a button on a card, below the ones it already has. */
export function addButton(html, label, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = game.i18n.localize(`SF2ESUMMONS.Card.${label}`);
  button.addEventListener("click", onClick);
  (html.querySelector(".card-buttons") ?? html.querySelector(".message-content"))?.append(button);
}

/** Whether a card has more than one thing to bring, and so a list to choose from. */
export function isChoice({ row }) {
  return !!(row.pick || row.vehicle || row.choices);
}

/**
 * Have the user choose what comes and where.
 * @param {object} card      From `readCard` or `readPlan`.
 * @param {object} request   What names it to the GM's client: `{message}` or `{plan}`.
 * @returns {Promise<{creature: object, choice: string, positions: object[]}|null>} Null when the user gave up.
 */
export async function choose(card, request) {
  if ( !card.token ) throw new Error("SF2ESUMMONS.Error.NoToken");
  const { creatures, first } = await ask("candidates", card, request);
  const choice = isChoice(card) ? await SummonPicker.choose({ id: request.message ?? card.item.id, creatures,
    empty: creatures.length ? null : emptyReason(card, first),
    title: card.isSpell ? game.i18n.localize("SF2ESUMMONS.Picker.Title", { spell: card.item.name, rank: card.rank })
      : card.item.name
  }) : creatures[0].value;
  if ( !choice ) return null;
  const creature = creatures.find(c => c.value === choice);
  const positions = await place(card, creature);
  return positions.length ? { creature, choice, positions } : null;
}

/** The rule that what came goes past, as a key of its notice, or null. */
function excess({ row, source, summoner }, brought) {
  const others = uuid => tokensFrom(uuid, summoner).filter(t => !brought.includes(t.uuid)).length;
  if ( row.alone?.some(others) ) return "SecondMinibot";
  if ( row.most && (others(source) >= row.most) ) return "FifthLight";
  return null;
}

/** Ask for what was chosen, and tell other modules when it is there. */
export async function carryOut(card, { choice, positions }) {
  const { message } = card;
  const result = await ask("summon", card, { message: message.id, choice, positions });
  // The slot is spent and the GM may allow it, so the rule is named and nothing is undone
  const over = excess(card, result.tokens);
  if ( over ) ui.notifications.warn(`SF2ESUMMONS.Card.${over}`, { localize: true });
  Hooks.callAll(`${MODULE_ID}.summoned`, { message, ...result });
  return result;
}

/** From the card to a creature on the map. */
async function summon(message) {
  const card = readCard(message);
  if ( !card ) return;
  await attempt(card.item, async () => {
    const chosen = await choose(card, { message: message.id });
    if ( !chosen ) return;
    await carryOut(card, chosen);
    // Only the "summon" trait has the creature act as it arrives
    const arrival = card.item.system.traits.value.includes("summon") ? "Arrived" : "Placed";
    ui.notifications.info(`SF2ESUMMONS.Card.${arrival}`, { format: { creature: chosen.creature.name } });
  });
}

/**
 * A spell that was cast opens the picker by itself; one only sent to chat waits for the button. A module
 * that planned the summon ahead returns false from the hook and carries it out itself.
 */
export function onCreateChatMessage(message) {
  if ( !message.isAuthor || !readCard(message)?.cast ) return;
  if ( Hooks.call(`${MODULE_ID}.preSummon`, message) !== false ) summon(message);
}

/**
 * The button of a spell stays until the card has brought its creature, so closing the picker costs
 * nothing. When the creature is gone it comes back for the GM alone, to undo a mistake without spending
 * another slot. Any other item spends nothing, so its button brings and puts away as often as wanted,
 * and where several share one effect it has a button for each.
 */
export function onRenderChatMessage(message, html) {
  if ( !message.isAuthor && !game.user.isGM ) return;
  const card = readCard(message);
  if ( !card || (card.row.ally && !game.user.isGM) ) return;
  const effect = standing(card);
  const used = card.isSpell && !!message.flags[MODULE_ID]?.effect;
  if ( used && (effect || !game.user.isGM) ) return;
  const [bring, putAway] = card.row.words ?? ["Summon", "PutAway"];
  if ( !effect || card.row.joins ) addButton(html, used ? "Again" : bring, () => summon(message));
  if ( effect ) addButton(html, putAway, () => standing(card)?.delete());
}

/** When an effect of ours comes, changes or goes, draw again the cards whose buttons depend on it. */
export function refreshCards(item) {
  const { message, source } = item.flags[MODULE_ID] ?? {};
  if ( !message ) return;
  const { single, joins } = SUMMONS[source] ?? {};
  const shared = single || joins;
  for ( const other of game.messages ) {
    const isIts = (other.id === message) || (other.flags[MODULE_ID]?.remind === item.uuid);
    if ( !isIts && !(shared && (other.flags[SYSTEM_ID]?.origin?.actor === item.parent.uuid)) ) continue;
    // The log would add a message that it has not loaded yet
    if ( ui.chat.element?.querySelector(`[data-message-id="${other.id}"]`) ) ui.chat.updateMessage(other);
  }
}

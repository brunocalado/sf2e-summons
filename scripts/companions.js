/*!
 * SF2e Summons
 * 2026 https://github.com/brunocalado
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License version 3.
 */

import { ask, attempt } from "./card.js";
import { CARRIERS } from "./carriers.js";
import { MODULE_ID } from "./constants.js";
import { place } from "./placement.js";

/**
 * How far, in feet, from its master a companion may be placed. No rule gives a number: this one keeps a
 * familiar from being dropped across the map to look around.
 */
export const COMPANION_RANGE = 30;

/** A familiar, a pet, or any other minion that is an actor of its own in the world. */
export function isCompanion(actor) {
  if ( !actor || (game.actors.get(actor.id) !== actor) || Object.values(CARRIERS).includes(actor.id) ) return false;
  return actor.isOfType("familiar")
    || (actor.isOfType("creature") && !!actor.system.traits?.value.includes("minion"));
}

/** The tokens of a companion, on every scene. */
export function companionTokens(actor) {
  return game.scenes.contents.flatMap(s => s.tokens.filter(t => t.actorId === actor.id));
}

/** The token on this scene of the character a companion belongs to. Only a familiar knows whose it is. */
function masterToken(companion) {
  if ( companion.isOfType("familiar") ) return companion.master?.getActiveTokens(true, true)[0] ?? null;
  const [selected, ...others] = canvas.tokens?.controlled ?? [];
  if ( selected?.actor?.isOfType("character") && !others.length ) return selected.document;
  return game.user.character?.getActiveTokens(true, true)[0] ?? null;
}

function putOnMap(companion) {
  return attempt(companion, async () => {
    const token = masterToken(companion);
    if ( !token ) throw new Error("SF2ESUMMONS.Error.NoMaster");
    const card = { item: companion, token, range: COMPANION_RANGE, row: {} };
    const [position] = await place(card,
      { name: companion.name, img: companion.prototypeToken.texture.src, size: companion.size });
    if ( position ) await ask("companion", card, { actor: companion.uuid, master: token.uuid, position });
  });
}

function takeOffMap(companion) {
  return attempt(companion, async () => {
    for ( const token of companionTokens(companion).filter(t => t.flags[MODULE_ID]) ) {
      await ask("remove", { item: companion }, { token: token.uuid });
    }
  });
}

/** Players get the entries for the companions they own. A GM drags the actor to the map instead. */
export function onActorContextOptions(directory, entries) {
  if ( game.user.isGM ) return;
  const add = (label, icon, act, isVisible) => {
    const find = li => game.actors.get(li.closest("[data-entry-id]")?.dataset.entryId);
    entries.push({ label: `SF2ESUMMONS.Companion.${label}`, icon,
      visible: li => {
        const actor = find(li);
        return isCompanion(actor) && actor.isOwner && isVisible(companionTokens(actor));
      },
      onClick: (event, li) => act(find(li))
    });
  };
  const isOurs = token => !!token.flags[MODULE_ID];
  add("Place", "fa-solid fa-location-dot", putOnMap,
    tokens => !tokens.some(t => isOurs(t) || (t.parent === canvas.scene)));
  add("TakeOff", "fa-solid fa-person-walking-arrow-right", takeOffMap, tokens => tokens.some(isOurs));
}

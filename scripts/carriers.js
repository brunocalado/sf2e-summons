/*!
 * SF2e Summons
 * 2026 https://github.com/brunocalado
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License version 3.
 */

/**
 * A token needs an actor in the world. Each summon is an unlinked token of one of these permanent
 * actors, and its delta holds the whole creature, so deleting the token leaves nothing behind. The
 * ids are fixed: tokens find their carrier again if it is deleted and created anew.
 */
export const CARRIERS = { npc: "sf2eSummonsNpc00", hazard: "sf2eSummonsHazar", vehicle: "sf2eSummonsVehic" };

const FOLDER_ID = "sf2eSummonsFolde";

/** Create the carriers that are missing. Only the active GM's client calls this. */
export async function ensureCarriers() {
  const missing = Object.entries(CARRIERS).filter(([, id]) => !game.actors.has(id));
  if ( !missing.length ) return;
  if ( !game.folders.has(FOLDER_ID) ) {
    await foundry.documents.Folder.implementation.create({ _id: FOLDER_ID, name: "SF2e Summons", type: "Actor" }, { keepId: true });
  }
  await foundry.documents.Actor.implementation.createDocuments(missing.map(([type, _id]) => ({
    _id, type, name: game.i18n.localize(`SF2ESUMMONS.Carrier.${type}`), folder: FOLDER_ID,
    ownership: { default: CONST.DOCUMENT_OWNERSHIP_LEVELS.NONE }
  })), { keepId: true });
}

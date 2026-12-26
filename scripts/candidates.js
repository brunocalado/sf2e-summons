/*!
 * SF2e Summons
 * 2026 https://github.com/brunocalado
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License version 3.
 */

import { SYSTEM_ID } from "./constants.js";
import { SUMMON_LEVEL } from "./catalogue.js";
import { SPACES } from "./helpers.js";

const FIELDS = ["system.details.level.value", "system.traits", "system.details.publication.title",
  "system.details.speed", "system.details.space", "system.attributes.ac.value", "system.attributes.hp.max",
  "system.attributes.speed"];

/** The highest level a card may bring, by rank. */
const levels = row => row.vehicle ?? SUMMON_LEVEL;

/** The creatures or vehicles a spell allows at some rank. */
async function allowed({ row, tradition }) {
  const found = [];
  for ( const pack of game.packs ) {
    if ( (pack.metadata.packageName !== SYSTEM_ID) || (pack.documentName !== "Actor") ) continue;
    const index = await pack.getIndex({ fields: FIELDS });
    for ( const { type, uuid, name, img, system } of index ) {
      if ( (type !== (row.vehicle ? "vehicle" : "npc")) || (system.traits.rarity !== "common") ) continue;
      const entry = { value: uuid, name, img, level: system.details.level.value,
        size: system.traits.size.value, book: system.details.publication.title };
      if ( row.vehicle ) {
        // Only the text of the Speed says whether it goes by land, water or air
        const { speed, space } = system.details;
        found.push({ ...entry, speed, width: space.wide / 5, height: space.long / 5 });
        continue;
      }
      const traits = system.traits.value;
      if ( !row.pick.some(trait => traits.includes(trait)) ) continue;
      const traditions = row.tradition ? traits.filter(trait => trait in CONFIG.PF2E.magicTraditions) : [];
      if ( traditions.length && !traditions.includes(tradition) ) continue;
      const { ac, hp, speed } = system.attributes;
      found.push({ ...entry, traits, ac: ac.value, hp: hp.max, speeds: speed });
    }
  }
  return found;
}

/**
 * What a choice brings, as an actor that is in no collection.
 * @param {object} card      From `readCard`.
 * @param {string} choice    The `value` of one of its candidates.
 */
export async function body(card, choice) {
  const { row, rank } = card;
  if ( row.build ) {
    const data = row.build(card, choice);
    const prototypeToken = { texture: { src: data.img } };
    // The system sizes the tokens of creatures only
    if ( data.type === "hazard" ) prototypeToken.width = prototypeToken.height = SPACES[data.system.traits.size.value];
    return new foundry.documents.Actor.implementation(foundry.utils.mergeObject({ prototypeToken }, data));
  }
  const original = await fromUuid(row.creature ?? choice);
  const creature = original.clone();
  // The system's own adjustment also raises the current HP, which writing the field alone does not
  if ( row.elite?.(rank) ) await creature.applyAdjustment("elite");
  // Preparing an actor puts its effects in the system's tracker, compendium or not. One that has run out there
  // is deleted at the next refresh, the locked pack refuses, and no other effect in the world expires after it
  for ( const actor of [original, creature] ) {
    for ( const effect of actor.itemTypes.effect ) game.pf2e.effectTracker.unregister(effect);
  }
  return creature;
}

/**
 * What a card may bring, the highest level first. Runs on the GM's client, because players
 * cannot see the system's bestiaries.
 * @param {object} card   From `readCard`.
 */
export async function candidates(card) {
  const { row } = card;
  if ( !row.pick && !row.vehicle ) {
    const choices = row.choices?.(card) ?? [{ value: row.creature ?? "built" }];
    return Promise.all(choices.map(async ({ value, label }) => {
      const { name, prototypeToken, size } = await body(card, value);
      return { value, label, name, img: prototypeToken.texture.src, size };
    }));
  }
  return (await allowed(card)).filter(c => c.level <= levels(row)[card.rank])
    .sort((a, b) => (b.level - a.level) || a.name.localeCompare(b.name, game.i18n.lang));
}

/** The lowest rank at which the spell has a creature to bring, or null. */
export async function firstRank(card) {
  const lowest = Math.min(...(await allowed(card)).map(c => c.level));
  const rank = levels(card.row).findIndex((level, i) => i && (lowest <= level));
  return rank > 0 ? rank : null;
}

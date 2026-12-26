/*!
 * SF2e Summons
 * 2026 https://github.com/brunocalado
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License version 3.
 */

import * as blocks from "./blocks.js";

/** The Servoshell programming language, and the spell. Each brings a minibot. */
const SERVOSHELL = "Compendium.sf2e.class-features.Item.KVc89RjerouF0wo1";
const JUNKBOT = "Compendium.sf2e.spells.Item.X7HA6V2phMsaFce3";

/** The Mechanic's Deploy Turret and Deploy Mine. The effects they leave carry these as their source. */
export const DEPLOY_TURRET = "Compendium.sf2e.actions.Item.i2EksIx4It5FW2NM";
export const DEPLOY_MINE = "Compendium.sf2e.actions.Item.ljJlGPTH8ZNH6DZj";

/** Highest vehicle level by spell rank, for Conjure Junkrod. */
const JUNKROD_LEVEL = [null, null, 0, 1, 4, 5, 7, 9, 11, 13, 15];

/** The ability of the Caypin and of the Nursery Drone. The clusters live on without the one they came from. */
const DETACH_CLUSTER = {
  creature: "Compendium.sf2e.alien-core-bestiary.Actor.tJuFnnUjPELHSpSI", ally: true, free: true, within: 5,
  limit: () => 2
};

/** An end that is not a time: until it is put away. */
const UNLIMITED = { value: "unlimited", sustained: false };
const NEXT_TURN = { value: "until the end of your next turn", sustained: false };

const MINE = {
  build: blocks.mine, within: 60, lasts: () => UNLIMITED, daily: true, joins: DEPLOY_MINE, title: "DeployedMines",
  limit: ({ level, abilities }) => 4 + abilities.int.mod + (2 * Math.floor(level / 5)),
  img: "systems/sf2e/icons/equipment/weapons/mine.webp", words: ["Deploy", "Collect"]
};

/**
 * What each card may bring, keyed by the compendium uuid of its item (`sourceOf`). Range, duration, Sustain and
 * picture are read from the item on the card, so only what the system does not hold is written here.
 *
 * One of these says what comes:
 * `pick`: any common creature with one of these traits, up to the level of the rank.
 * `vehicle`: any common vehicle, up to the level this table has for the rank.
 * `creature`: this one, by compendium uuid. `choices` may say how many.
 * `build`: a body from `blocks.js`. `choices`: what its player chooses among, as `{value, label}`.
 * `as`: the same as the item with this uuid, when the summoner has it.
 *
 * And these change how it comes:
 * `tradition`: a creature with traits of magical traditions must share the tradition of the casting.
 * `elite`: whether the creature is elite at a rank.
 * `minion`: a built body is a minion. The other creatures always are, and a vehicle never is.
 * `ally`: a creature of the GM calls it. It is neither summoned nor a minion, and only a GM may bring it.
 * `free`: no effect stands for it, so it outlives its summoner and stays at 0 HP.
 * `within`: the range in feet, where the item has none or its text narrows it. `Infinity` is anywhere on the
 *           scene, walls or not.
 * `lasts`: the duration at a rank, in the terms of a spell's. Every item that is not a spell needs one.
 * `single`: the summoner has one at a time, and the button of any card of it puts that one away.
 * `replaces`: the summoner has one at a time, and a new one ends the one before.
 * `joins`: what comes is added to the one effect of the item with this uuid, which ends when all are gone.
 * `limit`: how many tokens the summoner may have, from the summoner. One more is refused.
 * `alone`: the rules want the summoner to have nothing from these. The user is told, and it comes all the same.
 * `most`: how many the rules let the summoner have. Likewise.
 * `daily`: it ends when the summoner rests.
 * `count`: how many tokens come for a choice.
 * `apart`, `near`: the least and the greatest distance in feet between the two. `first`: the range of the
 *                  first one.
 * `shares`: it may stand in an occupied space, and nothing is said.
 * `fills`: it takes up its space, and the player is told so.
 * `note`: the key under `SF2ESUMMONS.Note`, at a rank, of what the effect's description must say.
 * `title`: the key under `SF2ESUMMONS.Body` of the effect's name. `img`: a picture, where the item has none.
 * `words`: the keys under `SF2ESUMMONS.Card` of the button that brings and the one that puts away.
 */
export const SUMMONS = {
  // Summon Animal
  "Compendium.sf2e.spells.Item.4YnON9JHYqtLzccu": { pick: ["animal"] },
  // Summon Construct
  "Compendium.sf2e.spells.Item.lKcsmeOrgHtK4xQa": { pick: ["construct"] },
  // Summon Fey
  "Compendium.sf2e.spells.Item.hs7h8f4Z1ZNdUt3s": { pick: ["fey"] },
  // Summon Plant or Fungus
  "Compendium.sf2e.spells.Item.jSRAyd57kd4WZ4yE": { pick: ["plant", "fungus"] },
  // Summon Robot
  "Compendium.sf2e.spells.Item.KlJEDmAOk1ztdNFf": { pick: ["tech"] },
  // Summon Undead
  "Compendium.sf2e.spells.Item.9WGeBwIIbbUuWKq0": { pick: ["undead"] },
  // Summon Elemental
  "Compendium.sf2e.spells.Item.lpT6LotUaQPfinjj": { pick: ["elemental"] },
  // Summon Celestial
  "Compendium.sf2e.spells.Item.lTDixrrNKaCvLKwX": { pick: ["celestial"] },
  // Summon Dragon
  "Compendium.sf2e.spells.Item.kghwmH3tQjMIhdH1": { pick: ["dragon"], tradition: true },
  // Summon Entity
  "Compendium.sf2e.spells.Item.i1TvBID5QLyXrUCa": { pick: ["aberration"] },
  // Summon Fiend
  "Compendium.sf2e.spells.Item.29ytKctjg7qSW2ff": { pick: ["fiend"] },
  // Summon Giant
  "Compendium.sf2e.spells.Item.e9UJoVYUd5kJWUpi": { pick: ["giant"] },
  // Summon Monitor
  "Compendium.sf2e.spells.Item.ZbEHglw5tkJ3grQZ": { pick: ["monitor"] },

  // Animate Armor
  "Compendium.sf2e.spells.Item.aKWVS9cT4q22loRJ": {
    creature: "Compendium.sf2e.alien-core-bestiary.Actor.2oGp04TzbcaiLlOa",
    elite: rank => rank >= 5, within: 5, note: rank => rank >= 5 ? "Aerial" : null
  },
  // Phantasmal Minion
  "Compendium.sf2e.spells.Item.xqmHD8JIjak15lRk": { build: blocks.phantasmalMinion, minion: true },
  // Junkbot
  [JUNKBOT]: { build: blocks.junkbot, minion: true, alone: [JUNKBOT, SERVOSHELL] },
  // Servoshell, for its firmware enhancement
  [SERVOSHELL]: { build: blocks.personalMinibot, minion: true, within: 5, lasts: () => UNLIMITED, single: true },
  // Firmware Enhancement, which gives a Technomancer by archetype the one of their language
  "Compendium.sf2e.feats.Item.YfoLxP5Fk8noUsgb": { as: SERVOSHELL },
  // Homunculus Limb
  "Compendium.sf2e.equipment.Item.uo8skyT3okFn1x2R": {
    build: blocks.homunculusLimb, minion: true, within: 5, lasts: () => UNLIMITED, single: true
  },
  // Illusory Creature
  "Compendium.sf2e.spells.Item.f8SBoXiXQjlCKqly": { build: blocks.illusoryCreature, choices: blocks.illusionSizes },
  // Mislead
  "Compendium.sf2e.spells.Item.WPXzPl7YbMEIGWfi": { build: blocks.double, within: 5 },
  // Project Image
  "Compendium.sf2e.spells.Item.0873MWM0qKDDv81O": {
    build: blocks.projectedImage, lasts: rank => ({ value: rank >= 9 ? "10 minutes" : "1 minute", sustained: true })
  },
  // Holographic Stand-In
  "Compendium.sf2e.spells.Item.4yllv8kIihHNb2xj": {
    build: blocks.double, lasts: rank => ({ value: rank >= 9 ? "10 minutes" : "1 minute", sustained: false })
  },
  // Ghostly Carrier
  "Compendium.sf2e.spells.Item.rthC6dGm3nNrt1xN": { build: blocks.ghostlyCarrier, within: 5 },

  // Build Sentries. The text says "within range" and gives none, so it is the reach of a sentry
  "Compendium.sf2e.spells.Item.tlGugw7XE5xYUsxZ": {
    build: blocks.sentry, choices: blocks.counts("Sentries", 3), count: Number, within: 30, note: () => "SentryRange"
  },
  // Build Healing Station
  "Compendium.sf2e.spells.Item.yG9AUj9Krcrx7U87": { build: blocks.healingStation, within: 5 },
  // Build Shield Generator. It appears adjacent; the 60 feet of the system's data are its aura
  "Compendium.sf2e.spells.Item.q0JMsrMuk19oLzXY": { build: blocks.shieldGenerator, within: 5 },
  // Junk Barricade
  "Compendium.sf2e.feats.Item.nhow9Elrd1ORFGAm": {
    build: blocks.junkBarricade, within: 5, lasts: () => UNLIMITED, fills: true
  },
  // Barricade
  "Compendium.sf2e.feats.Item.9S5mBcJujWOYCE6j": { build: blocks.marker("med"), within: 5, lasts: () => NEXT_TURN },
  // Surveillance Vision
  "Compendium.sf2e.spells.Item.cn0QFZOBORN9mwr0": {
    build: blocks.eye("Camera", { ac: 10, hp: 1 }), shares: true, replaces: true,
    lasts: rank => rank >= 7 ? UNLIMITED : { value: "8 hours", sustained: false }
  },
  // Judgment Cannon
  "Compendium.sf2e.spells.Item.onJigrID4TH48kag": { build: blocks.marker("med") },
  // Build Booster Ring, 10 feet wide
  "Compendium.sf2e.spells.Item.yIRR3rgI0gtNrKQf": { build: blocks.marker("lg", "BoosterRing") },
  // Floating Flame
  "Compendium.sf2e.spells.Item.2ZdHjnpEQJuqOYSG": { build: blocks.marker("med"), shares: true },
  // Emoji Armament
  "Compendium.sf2e.spells.Item.QnVLetx8Ajiu5XVk": { build: blocks.marker("med") },
  // Singularity Seed
  "Compendium.sf2e.spells.Item.aPZMapuunaNpxubp": { build: blocks.marker("med", "Singularity") },
  // Liminal Hyperlink
  "Compendium.sf2e.spells.Item.CmzIZs20jwoaqhzy": {
    build: blocks.marker("med", "Hyperlink"), count: () => 2, apart: 15
  },
  // Light
  "Compendium.sf2e.spells.Item.WBmvzNDfpwka3qT4": { build: blocks.light, shares: true, most: 4, daily: true },
  // Scouting Eye. Any damage destroys it
  "Compendium.sf2e.spells.Item.Ek5XI0aEdZhBgm21": { build: blocks.eye(null, { hp: 1 }), shares: true, within: 500 },
  // Summon Drift Prophet. An incarnate is not fully a creature: nothing can target it, and it is no minion
  "Compendium.sf2e.spells.Item.IKzuw8XgMMw7ErSJ": {
    build: blocks.marker("lg", "DriftProphet"), lasts: () => NEXT_TURN, note: () => "Incarnate"
  },
  // Summon Giant Robot
  "Compendium.sf2e.spells.Item.UDhfM3MWs5yAsCvx": {
    build: blocks.marker("huge", "GiantRobot"), note: () => "Incarnate"
  },
  // Wormhole
  "Compendium.sf2e.feats.Item.afWWdc7Fc7p93fQg": {
    build: blocks.marker("med"), count: () => 2, apart: 15, within: 100,
    lasts: () => ({ value: "1 minute", sustained: true })
  },
  // Wormhole Warren
  "Compendium.sf2e.feats.Item.tFQeG2J1OxlXi0TI": {
    build: blocks.marker("med", "Wormhole"), count: () => 2, apart: 15, first: 5, within: 100,
    lasts: () => ({ value: "1 minute", sustained: true })
  },
  // Singularity
  "Compendium.sf2e.feats.Item.kTXp7QPeIlNfl5CN": {
    build: blocks.marker("med"), shares: true, within: 60, lasts: () => NEXT_TURN
  },
  // Momentum. The afterimage stands where the summoner was, two Steps ago
  "Compendium.sf2e.feats.Item.Uz6dTsSRif8UYWLN": { build: blocks.double, within: 10, lasts: () => NEXT_TURN },
  // Seedpod Surveillance
  "Compendium.sf2e.feats.Item.k9K2sjAw9ocFSwfx": {
    build: blocks.eye("Seedpod"), shares: true, within: 200, lasts: () => ({ value: "1 minute", sustained: false })
  },

  // Conjure Junkrod. The vehicle appears adjacent; the 30 feet of the system's data are to the scrap
  "Compendium.sf2e.spells.Item.iIub6uEavnMJEN4z": { vehicle: JUNKROD_LEVEL, within: 5 },

  // Deploy Turret, which also recalls it
  [DEPLOY_TURRET]: {
    build: blocks.turret, within: 30, lasts: () => UNLIMITED, single: true, fills: true, title: "DeployedTurret",
    img: "systems/sf2e/icons/equipment/weapons/teal-sci-fi-gun.webp", words: ["Deploy", "Recall"]
  },
  // Deploy Mine
  [DEPLOY_MINE]: MINE,
  // Double Deployment
  "Compendium.sf2e.feats.Item.FwHl8SuyRHkMXLOg": { ...MINE, count: () => 2, near: 30 },

  // Detach Cluster, of the Caypin and of the Nursery Drone
  "Compendium.sf2e.alien-core-bestiary.Actor.KhaMzHtK01C2G918.Item.guTTxV36Hta754mW": DETACH_CLUSTER,
  "Compendium.sf2e.secrets-of-the-swarm-bestiary.Actor.yLYuV9V8iB4GmACa.Item.guTTxV36Hta754mW": DETACH_CLUSTER,
  // Leave Behind, of the Proog Swarm. They fall where the swarm was, and it has moved away since
  "Compendium.sf2e.alien-core-bestiary.Actor.MtP37VGpOIR6BmQT.Item.OHFhw7i9c00uuLrF": {
    creature: "Compendium.sf2e.alien-core-bestiary.Actor.4Ne5pnML3LV9xYYU", ally: true, free: true,
    choices: blocks.counts("Proogs", 4), count: Number, within: Infinity
  },
  // Generate Scamp, of the Rejuvenating Projector. They appear next to a podium that may be no token
  "Compendium.sf2e.guilt-of-the-grave-world-bestiary.Actor.1RHRano7xlPt44Is.Item.k2oija8LqfQPgfMj": {
    creature: "Compendium.sf2e.alien-core-bestiary.Actor.SnEh8IjIko0y8USu", ally: true, single: true,
    count: () => 2, within: Infinity, lasts: () => UNLIMITED
  },
  // Deploy Drone, of the Security Sharpshooter
  "Compendium.sf2e.rulebook-bestiaries.Actor.nppecukdT37pGuMA.Item.iP48GYlDSoWAeqqE": {
    build: blocks.hardlightDrone, ally: true, single: true, within: 30, lasts: () => UNLIMITED,
    img: "systems/sf2e/icons/abilities/tentacle-drone.webp"
  }
};

/**
 * The key of an item in the tables above. The abilities of a creature have no source of their own once it
 * is in the world, but they keep the id they have in the compendium, and the creature keeps its source.
 */
export function sourceOf(item) {
  const inCreature = `${item.actor?._stats.compendiumSource}.Item.${item.id}`;
  return inCreature in SUMMONS ? inCreature : item._stats.compendiumSource;
}

/**
 * The cards that do something to a turret or mine already on the map: one button for each entry, which is
 * the name of a function of `mechanic.js`.
 */
export const CONTROLS = {
  // Self-Destruct
  "Compendium.sf2e.feats.Item.1kFShopd36zsmjsf": ["SelfDestruct"],
  // Detonate Mine
  "Compendium.sf2e.actions.Item.x1XORr76jCEEDJJV": ["Detonate"],
  // Double Detonation
  "Compendium.sf2e.feats.Item.Dvj8faWGtj27eefJ": ["Detonate", "Detonate"],
  // Reposition Exocortex
  "Compendium.sf2e.actions.Item.36WO6WJzTz2Qsm16": ["Reposition"],
  // Redeploy Munitions, for every mine in turn
  "Compendium.sf2e.feats.Item.bAyfyfuhHRQ7aCVP": ["RepositionMine"]
};

/** How many tokens a row brings for a choice. */
export function countOf(row, choice) {
  return row.count?.(choice) ?? 1;
}

/** Whether what a row brings is a minion, which a character has at most four of. */
export function isMinion(row) {
  return !row.ally && !!(row.pick || row.creature || row.minion);
}

/** Highest creature level a summon spell brings, by spell rank (Player Core, "summon" trait). */
export const SUMMON_LEVEL = [null, -1, 1, 2, 3, 5, 7, 9, 11, 13, 15];

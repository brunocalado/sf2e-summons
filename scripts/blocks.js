/*!
 * SF2e Summons
 * 2026 https://github.com/brunocalado
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License version 3.
 */

import { MODULE_ID } from "./constants.js";

/**
 * Bodies that no compendium has, written from the numbers in the rules. Each one takes a card from
 * `readCard` and returns the data of an actor.
 */

/** The numbers an image or a servant takes from its creator. */
function defenses({ summoner }) {
  const { fortitude, reflex, will } = summoner.saves;
  return { ac: summoner.attributes.ac.value,
    saves: { fortitude: { value: fortitude.mod }, reflex: { value: reflex.mod }, will: { value: will.mod } } };
}

function immunities(...types) {
  return types.map(type => ({ type }));
}

/** What makes a token look like the summoner's own. */
function likeness({ token }) {
  const { texture, ring } = token.toObject();
  return { name: token.name, img: texture.src, prototypeToken: { texture, ring } };
}

/** Player Core, "Phantasmal Minion Statistics". */
export const phantasmalMinion = ({ item }) => ({
  type: "npc", name: item.name, img: item.img,
  system: {
    traits: { value: ["force", "mindless"], size: { value: "med" }, rarity: "common" },
    details: { level: { value: -1 } },
    abilities: { str: { mod: -4 }, dex: { mod: 2 }, con: { mod: 0 }, int: { mod: -5 }, wis: { mod: 0 }, cha: { mod: 0 } },
    perception: { mod: 0, senses: [{ type: "darkvision" }] },
    attributes: {
      ac: { value: 13 }, hp: { value: 4, max: 4 },
      speed: { value: 0, otherSpeeds: [{ type: "fly", value: 30 }] },
      resistances: [{ type: "all-damage", value: 5, exceptions: ["force", "ghost-touch"] }],
      immunities: immunities("disease", "mental", "non-magical", "paralyzed", "poison", "precision", "spirit", "unconscious")
    },
    saves: { fortitude: { value: 0 }, reflex: { value: 4 }, will: { value: 0 } },
    skills: { stealth: { base: 8 } }
  }
});

/** Tech Core, "Minibot Statistics". */
function minibot(name, img, hp) {
  return {
    type: "npc", name, img,
    system: {
      traits: { value: ["construct", "robot", "tech"], size: { value: "tiny" }, rarity: "common" },
      details: { level: { value: -1 }, languages: { value: ["common"] } },
      abilities: { str: { mod: -4 }, dex: { mod: 3 }, con: { mod: 0 }, int: { mod: -5 }, wis: { mod: 0 }, cha: { mod: 0 } },
      perception: { mod: 0, senses: [{ type: "darkvision" }] },
      attributes: {
        ac: { value: 14 }, hp: { value: hp, max: hp },
        speed: { value: 0, otherSpeeds: [{ type: "fly", value: 30 }] },
        weaknesses: [{ type: "electricity", value: 1 }],
        immunities: immunities("area-damage", "bleed", "death-effects", "disease", "doomed", "drained", "fatigued",
          "healing", "mental", "nonlethal-attacks", "paralyzed", "poison", "sickened", "spirit", "unconscious",
          "vitality", "void")
      },
      saves: { fortitude: { value: 0 }, reflex: { value: 4 }, will: { value: 0 } },
      skills: { acrobatics: { base: 6 } }
    }
  };
}

export const junkbot = ({ item }) => minibot(item.name, item.img, 4);

/** The personal minibot of the Servoshell programming language is as much tougher as its owner's level. */
export const personalMinibot = ({ item, summoner }) => {
  return minibot(game.i18n.localize("SF2ESUMMONS.Body.Minibot"), item.img, 4 + summoner.level);
};

/** The sizes of Illusory Creature: up to Large at rank 2, and one more for each rank above it. */
export const illusionSizes = ({ rank }) => ["tiny", "sm", "med", "lg", "huge", "grg"].slice(0, rank + 2)
  .map(size => ({ value: size, label: CONFIG.PF2E.actorSizes[size] }));

/** A hit ends the image, so it has 1 HP. */
export const illusoryCreature = ({ item, rank }, size) => {
  const { dc, check } = item.spellcasting.statistic;
  const save = { value: dc.value - 10 };
  return {
    type: "npc", name: item.name, img: item.img,
    system: {
      traits: { value: [], size: { value: size }, rarity: "common" },
      attributes: { ac: { value: dc.value }, hp: { value: 1, max: 1 } },
      saves: { fortitude: save, reflex: save, will: save }
    },
    items: [{
      _id: foundry.utils.randomID(), type: "melee", name: game.i18n.localize("SF2ESUMMONS.Body.Strike"),
      system: {
        bonus: { value: check.mod },
        damageRolls: { illusion: { damage: `${rank + 1}d4`, damageType: "mental" } },
        traits: { value: ["nonlethal"] }
      }
    }]
  };
};

/** Project Image: the caster's own AC and saves, and a hit ends it. */
export const projectedImage = card => {
  const { ac, saves } = defenses(card);
  return {
    type: "npc", ...likeness(card),
    system: {
      traits: { value: [], size: { value: card.summoner.size }, rarity: "common" },
      attributes: { ac: { value: ac }, hp: { value: 1, max: 1 } }, saves
    }
  };
};

/** A double whose text gives it no statistics. A hazard without AC and HP cannot be hurt. */
export const double = card => ({
  type: "hazard", ...likeness(card),
  system: { traits: { value: [], size: { value: card.summoner.size }, rarity: "common" } }
});

/** Ghostly Carrier: destroyed by any damage. */
export const ghostlyCarrier = card => {
  const { ac, saves } = defenses(card);
  return {
    type: "npc", name: card.item.name, img: card.item.img,
    system: {
      traits: { value: [], size: { value: "tiny" }, rarity: "common" },
      attributes: { ac: { value: ac }, hp: { value: 1, max: 1 } }, saves
    }
  };
};

export const homunculusLimb = card => {
  const { item, summoner } = card;
  const { ac, saves } = defenses(card);
  const { level } = summoner;
  return {
    type: "npc", name: item.name, img: item.img,
    system: {
      traits: { value: ["construct", "magical", "magitech"], size: { value: "tiny" }, rarity: "common" },
      details: { level: { value: level } },
      perception: { mod: level + 3, senses: [{ type: "low-light-vision" }] },
      attributes: {
        ac: { value: ac }, hp: { value: 5 * level, max: 5 * level },
        speed: { value: 25, otherSpeeds: [{ type: "climb", value: 25 }] }
      },
      saves,
      skills: { acrobatics: { base: level + 3 }, stealth: { base: level + 3 } }
    }
  };
};

/** The drone a Security Sharpshooter prints, which only hovers in place. */
export const hardlightDrone = card => {
  const { ac, saves } = defenses(card);
  return {
    type: "npc", name: game.i18n.localize("SF2ESUMMONS.Body.HardlightDrone"), img: card.row.img,
    system: {
      traits: { value: ["construct", "mindless", "robot", "tech"], size: { value: "sm" }, rarity: "common" },
      details: { level: { value: card.summoner.level } },
      attributes: { ac: { value: ac }, hp: { value: 15, max: 15 }, speed: { value: 0 } }, saves
    }
  };
};

/**
 * A thing that is no creature. With HP it can be damaged; without, it only marks a place. Either way it
 * stands on nobody's side, so it neither flanks nor counts as an enemy.
 * @param {object} item
 * @param {object} data
 * @param {string} [data.name]     A key under `SF2ESUMMONS.Body`, where the name of the item is not a thing's.
 * @param {string} [data.disable]  How to disable it.
 * @param {object} [data.token]    What its token has besides the picture, such as sight or light.
 */
function thing(item, { name, img = item.img, size = "med", traits = [], ac = null, hp = 0, hardness = 0, immune = [],
  token = {}, level = 0, saves = {}, disable = "" }) {
  return {
    type: "hazard", name: name ? game.i18n.localize(`SF2ESUMMONS.Body.${name}`) : item.name, img,
    system: {
      traits: { value: traits, size: { value: size }, rarity: "common" },
      details: { level: { value: level }, disable },
      attributes: { ac: { value: ac }, hp: { value: hp, max: hp }, hardness, immunities: immunities(...immune) },
      saves
    },
    prototypeToken: token
  };
}

/** The spells that build a small device share all but its HP and Hardness. */
function device(item, name, hp, hardness = 0) {
  const immune = ["critical-hits", "precision"];
  return thing(item, { name, size: "sm", traits: ["tech"], ac: 10, hp, hardness, immune });
}

export const sentry = ({ item, rank }) => device(item, "Sentry", 15 + (10 * Math.floor((rank - 3) / 2)), 3);

/** The choice between one body and several, each with its own words: `<name>1`, `<name>2` and so on. */
export const counts = (name, most) => () => Array.fromRange(most, 1)
  .map(n => ({ value: String(n), label: `SF2ESUMMONS.Body.${name}${n}` }));

export const healingStation = ({ item, rank }) => device(item, "HealingStation", 30 + (30 * Math.floor((rank - 3) / 3)));

export const shieldGenerator = ({ item, rank }) => device(item, "ShieldGenerator", 40 + (10 * (rank - 4)));

export const junkBarricade = ({ item }) => thing(item, { hp: 54, hardness: 15 });

/** A thing with no statistics. */
export const marker = (size, name) => ({ item }) => thing(item, { size, name });

export const light = ({ item, rank }) => {
  const radius = rank >= 4 ? 60 : 20;
  return thing(item, { size: "tiny", token: { light: { bright: radius, dim: 2 * radius } } });
};

/** Something its owner sees through, with the summoner's own darkvision. A range of null has no end. */
export const eye = (name, defenses = {}) => ({ item, summoner }) => thing(item, { name, size: "tiny", ...defenses,
  token: {
    sight: { enabled: true, ...(summoner.hasDarkvision ? { range: null, visionMode: "darkvision" } : { range: 0 }) }
  }
});

function classDC(summoner) {
  if ( !summoner.classDC ) throw new Error("SF2ESUMMONS.Error.NoClassDC");
  return summoner.classDC.dc.value;
}

/** The maximum HP of a Mechanic's turret. */
export const turretHP = ({ level, abilities }) => 10 + ((2 + abilities.int.mod) * level);

/** Tech Core, "Turret". Its HP outlast it: `stored` is what it had when it last left the map. */
export const turret = ({ item, row, summoner }) => {
  const { level } = summoner;
  const int = summoner.abilities.int.mod;
  const max = turretHP(summoner);
  const stored = Math.min(summoner.flags[MODULE_ID]?.turret?.hp ?? max, max);
  if ( !stored ) throw new Error("SF2ESUMMONS.Error.TurretDown");
  const save = { value: level + int + (level >= 15 ? 6 : level >= 10 ? 4 : 2) };
  const data = thing(item, { name: "Turret", img: row.img, traits: ["tech"], level, ac: classDC(summoner), hp: max,
    hardness: level >= 15 ? 20 : level >= 10 ? 15 : level >= 5 ? 10 : 5, saves: { fortitude: save, reflex: save } });
  data.system.attributes.hp.value = stored;
  return data;
};

export const mine = ({ item, row, summoner }) => thing(item, { name: "Mine", img: row.img, traits: ["tech"],
  level: summoner.level, disable: game.i18n.localize("SF2ESUMMONS.Note.Mine", { dc: classDC(summoner) }) });

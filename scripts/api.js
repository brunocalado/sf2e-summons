/*!
 * SF2e Summons
 * 2026 https://github.com/brunocalado
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License version 3.
 */

import { ask, carryOut, choose, isChoice, readCard, readPlan } from "./card.js";
import { listOf, runningEffect, sustain } from "./lifetime.js";

/** What names a summon to the GM's client before there is a card. Plain JSON, for the caller to store. */
function planOf({ item, rank, token }) {
  const own = token ?? item.actor?.getActiveTokens(true, true)[0];
  return { item: item.uuid, rank: item.isOfType("spell") ? rank ?? item.rank : null, token: own?.uuid ?? null };
}

function read(plan) {
  const card = readPlan(plan);
  if ( !card ) throw new Error("SF2ESUMMONS.Error.NotACard");
  return card;
}

function effectOf(uuid) {
  const effect = runningEffect(uuid);
  if ( !effect ) throw new Error("SF2ESUMMONS.Error.Gone");
  return effect;
}

/**
 * The public functions, described in `docs/API.md`. A summon always needs the card of a cast: without one, any
 * script on a player's client could ask for a creature that nobody paid for.
 */
export const api = {
  apiVersion: 1,

  /** Whether this item brings something that can be planned. */
  canSummon(item) {
    const card = readPlan(planOf({ item }));
    return !!card && !card.unproven && (!card.row.ally || game.user.isGM);
  },

  /** What the user would choose among, or an empty list when there is nothing to choose. */
  async options(item, { rank, token } = {}) {
    const plan = planOf({ item, rank, token });
    const card = read(plan);
    if ( !isChoice(card) ) return [];
    const { creatures } = await ask("candidates", card, { plan });
    return creatures.map(({ label, ...c }) => label ? { ...c, name: game.i18n.localize(label) } : c);
  },

  /** Let the user choose and place now what will be summoned later. */
  async plan({ item, rank, token }) {
    const plan = planOf({ item, rank, token });
    const chosen = await choose(read(plan), { plan });
    return chosen && { ...plan, choice: chosen.choice, positions: chosen.positions };
  },

  /** Whether a plan could be carried out at this moment. */
  async check(plan) {
    try {
      await ask("check", read(plan), { plan });
      return { ok: true };
    } catch(error) {
      if ( !error.message.startsWith("SF2ESUMMONS.") ) throw error;
      return { ok: false, reason: error.message };
    }
  },

  /** Carry out a plan with the card of its cast. */
  async summon({ message, plan }) {
    const card = readCard(message);
    if ( !card ) throw new Error("SF2ESUMMONS.Error.NotACard");
    return carryOut(card, plan);
  },

  list: listOf,

  async sustain(uuid) {
    const effect = effectOf(uuid);
    if ( !effect.system.duration.sustained ) throw new Error("SF2ESUMMONS.Error.NotSustained");
    return sustain(effect);
  },

  async dismiss(uuid) {
    await effectOf(uuid).delete();
  }
};

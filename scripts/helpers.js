/*!
 * SF2e Summons
 * 2026 https://github.com/brunocalado
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License version 3.
 */

import { SUMMONS } from "./catalogue.js";
import { MODULE_ID } from "./constants.js";

/** Width in grid spaces of each creature size. */
export const SPACES = { tiny: 0.5, sm: 1, med: 1, lg: 2, huge: 3, grg: 4 };

/**
 * Space between two circles on a gridless scene, in scene units; negative when they overlap. The
 * occupied offsets that every other grid uses are empty there.
 */
function gridlessGap(a, b) {
  const grid = a.parent.grid;
  const centers = grid.measurePath([a.getCenterPoint(), b.getCenterPoint()]).distance;
  return centers - ((a.width + b.width) / 2 * grid.distance);
}

/**
 * Distance between two tokens of one scene. It reads only the documents, so the GM's client can judge
 * a scene that it is not viewing.
 * @returns {number} Infinity when either token lies outside the scene.
 */
export function distance(a, b) {
  const grid = a.parent.grid;
  if ( grid.isGridless ) return Math.max(0, gridlessGap(a, b));
  const to = b.getOccupiedGridSpaceOffsets();
  let min = Infinity;
  for ( const p of a.getOccupiedGridSpaceOffsets() ) {
    for ( const q of to ) min = Math.min(min, grid.measurePath([p, q]).distance);
  }
  return min;
}

function isLineBlocked(from, to, type) {
  // Without a level, core falls back to the one this client is viewing
  const level = from.parent.levels.get(from.level);
  return CONFIG.Canvas.polygonBackends[type].testCollision(from.getCenterPoint(), to.getCenterPoint(),
    { type, mode: "any", level });
}

function overlaps(a, b) {
  const grid = a.parent.grid;
  // Token positions are whole pixels, so circles that only touch may appear to overlap by one
  if ( grid.isGridless ) return gridlessGap(a, b) < -(grid.distance / grid.size);
  const taken = new Set(b.getOccupiedGridSpaceOffsets().map(o => `${o.i}.${o.j}.${o.k}`));
  return a.getOccupiedGridSpaceOffsets().some(o => taken.has(`${o.i}.${o.j}.${o.k}`));
}

/**
 * Whether something the user can see takes up the space, by the rules. The player is told, and may use it all
 * the same: it is the table's to decide, so `placementError` does not ask this.
 * @param {TokenDocument} token   The newcomer. In the player's preview it is a token of the summoner, so only its
 *                                own width tells its size.
 * @param {object} card           From `readCard`. With a `viewer`, its token is the one that moves.
 */
export function isOccupied(token, { item, token: from, viewer }) {
  // The summon trait asks for an unoccupied space, whatever the size. Otherwise a Tiny creature shares its
  // space with any other
  const isSummoned = !!item.system.traits?.value?.includes("summon");
  return token.parent.tokens.some(other => {
    // A hidden creature is ignored: a word about the space would tell the player it is there
    if ( other.hidden || (other.level !== token.level) || (viewer && (other === from)) ) return false;
    if ( SUMMONS[other.flags[MODULE_ID]?.source]?.fills ) return overlaps(token, other);
    if ( !other.actor?.isOfType("creature") || other.actor.isDead ) return false;
    if ( !isSummoned && (Math.min(token.width, other.width) < 1) ) return false;
    return overlaps(token, other);
  });
}

/**
 * Why a token may not appear where it was placed. The player's preview and the GM's verdict both call
 * this, so they cannot disagree.
 * @param {TokenDocument} token        The newcomer, at the chosen place. It does not exist in the scene yet.
 * @param {object} card                From `readCard`: its range, its row, and the summoner's token. A token
 *                                     that teleports is measured from itself, and `viewer` must see the place.
 * @param {TokenDocument[]} [placed]   Those already placed for the same card.
 * @returns {string|null} A localization key, or null when the place is good.
 */
export function placementError(token, { token: summoner, range, row, viewer }, placed = []) {
  const isFirst = !placed.length;
  if ( row.first && isFirst && (distance(summoner, token) > row.first) ) return "SF2ESUMMONS.Error.FirstTooFar";
  if ( distance(summoner, token) > range ) return "SF2ESUMMONS.Error.TooFar";
  const blocked = viewer ? isLineBlocked(viewer, token, "sight") : isLineBlocked(summoner, token, "move");
  if ( blocked && (range !== Infinity) ) return "SF2ESUMMONS.Error.NoLine";
  if ( placed.some(other => overlaps(token, other)) ) return "SF2ESUMMONS.Error.SamePlace";
  if ( row.apart && !isFirst && (distance(placed[0], token) < row.apart) ) return "SF2ESUMMONS.Error.TooClose";
  if ( row.near && !isFirst && (distance(placed[0], token) > row.near) ) return "SF2ESUMMONS.Error.TooFarApart";
  return null;
}

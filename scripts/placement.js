/*!
 * SF2e Summons
 * 2026 https://github.com/brunocalado
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License version 3.
 */

import { countOf } from "./catalogue.js";
import { MODULE_ID, SYSTEM_ID } from "./constants.js";
import { SPACES, isOccupied, placementError } from "./helpers.js";

/** Beyond this many feet the area is not painted: it would cover the map, one shape per square. */
const PAINTED = 120;

/** Paint what lies within range of the summoner. */
function highlight(layer, token, range) {
  const grid = token.parent.grid;
  const reach = range / grid.distance;
  if ( grid.isGridless ) {
    const { x, y } = token.getCenterPoint();
    const shape = new PIXI.Circle(x, y, (reach + (token.width / 2)) * grid.size);
    canvas.interface.grid.highlightPosition(layer, { shape });
    return;
  }
  const occupied = token.getOccupiedGridSpaceOffsets();
  const { x, y, width, height } = token.bounds;
  const margin = (reach + 1) * grid.size;
  const [i0, j0, i1, j1] = grid.getOffsetRange({ x: x - margin, y: y - margin,
    width: width + (2 * margin), height: height + (2 * margin) });
  for ( let i = i0; i < i1; i++ ) {
    for ( let j = j0; j < j1; j++ ) {
      if ( !occupied.some(o => grid.measurePath([o, { i, j, k: o.k }]).distance <= range) ) continue;
      canvas.interface.grid.highlightPosition(layer, grid.getTopLeftPoint({ i, j }));
    }
  }
}

/**
 * Let the player choose where each token appears. Nothing is created here.
 * @param {object} card       From `readCard`.
 * @param {object} creature   From the GM's list of candidates.
 * @returns {Promise<{x: number, y: number, elevation: number}[]>} Empty when the player gave up on any of them.
 */
export async function place(card, creature) {
  const { item, token, range, row } = card;
  const count = countOf(row, creature.value);
  const scene = token.parent;
  if ( range === null ) throw new Error("SF2ESUMMONS.Error.NoRange");
  if ( !canvas.ready || (canvas.scene !== scene) || (canvas.level.id !== token.level) ) {
    throw new Error("SF2ESUMMONS.Error.OtherScene");
  }

  // `placeTokens` demands an owned token, and the player owns no part of the creature yet: the preview
  // is a token of the summoner with the creature's picture and size
  const { actorId, actorLink, delta, level, elevation } = token.toObject();
  const preview = {
    actorId, actorLink, delta, level, elevation, name: creature.name, texture: { src: creature.img },
    width: creature.width ?? SPACES[creature.size], height: creature.height ?? SPACES[creature.size],
    flags: { [SYSTEM_ID]: { linkToActorSize: false } }
  };

  const accepted = [];
  let warned = null;
  const preConfirm = ({ document }) => {
    const error = placementError(document, card, accepted);
    if ( error ) {
      ui.notifications.warn(game.i18n.localize(error, { spell: item.name }));
      return false;
    }
    // The first click on a taken space says so, and the second one there uses it. Without a grid the pointer
    // may have moved a little between them
    const { x, y } = document;
    const isRepeated = warned && (Math.hypot(x - warned.x, y - warned.y) < (scene.grid.size / 2));
    if ( !row.shares && !isRepeated && isOccupied(document, card) ) {
      warned = { x, y };
      ui.notifications.warn("SF2ESUMMONS.Card.Taken", { localize: true });
      return false;
    }
    warned = null;
    return !!accepted.push(document);
  };

  const keys = new AbortController();
  const cancel = () => {
    keys.abort();
    canvas.tokens.deactivate();  // Ends the placement with nothing placed
    canvas.tokens.activate();
  };
  // Core would skip only this one and go on to the next, but a right click gives up on all of them. Not before the
  // button is up: `activate` resets the mouse manager, which has just begun a drag to pan the map
  const preSkip = () => {
    window.addEventListener("pointerup", cancel, { capture: true, once: true, signal: keys.signal });
    return false;
  };

  // What is repositioned is measured from its own token, and the open sheet is that of whoever sees the place
  const sheet = (card.viewer ?? token).actor?.sheet;
  const element = sheet?.rendered ? sheet.element : null;
  const frame = element?.jquery ? element[0] : element;  // jQuery on the system's V1 sheets
  const isInTheWay = !!frame && !frame.classList.contains("minimized");

  // A new name each time: starting again cancels the placement before, which then destroys its own layer
  const layer = `${MODULE_ID}.${foundry.utils.randomID()}`;
  canvas.interface.grid.addHighlightLayer(layer);
  // Core's Escape closes the open windows first and reaches the placement only on the next press
  window.addEventListener("keydown", event => {
    if ( event.key !== "Escape" ) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    cancel();
  }, { capture: true, signal: keys.signal });
  const hint = ui.notifications.info("SF2ESUMMONS.Card.Place", { format: { name: creature.name }, permanent: true });
  try {
    if ( range <= PAINTED ) highlight(layer, token, range);
    if ( isInTheWay ) await sheet.minimize();
    if ( keys.signal.aborted ) return [];  // Escape came while the sheet was folding
    const placed = await canvas.tokens.placeTokens(Array(count).fill(preview),
      { create: false, allowRotation: false, preConfirm, preSkip });
    if ( placed.length < count ) return [];
    return placed.map(({ x, y, elevation }) => ({ x, y, elevation }));
  } finally {
    keys.abort();
    hint.remove();
    canvas.interface.grid.destroyHighlightLayer(layer);
    if ( isInTheWay ) await sheet.maximize();
  }
}

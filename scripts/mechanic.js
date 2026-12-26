/*!
 * SF2e Summons
 * 2026 https://github.com/brunocalado
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License version 3.
 */

import { turretHP } from "./blocks.js";
import { addButton, ask, attempt, readOrigin } from "./card.js";
import { CONTROLS, DEPLOY_MINE, DEPLOY_TURRET } from "./catalogue.js";
import { MODULE_ID } from "./constants.js";
import { distance } from "./helpers.js";
import { isFrom, runningOf, tokensOf } from "./lifetime.js";
import { place } from "./placement.js";

/** How far, in feet, a Mechanic can command a turret or mine. */
const REACH = 150;

/**
 * The turret or mine a button is for: the one selected, or the only one within reach.
 * @param {object} card          From `readOrigin`.
 * @param {string[]} sources     Of what: `DEPLOY_TURRET`, `DEPLOY_MINE`.
 */
function target({ token, summoner }, sources) {
  if ( !token ) throw new Error("SF2ESUMMONS.Error.NoToken");
  const near = token.parent.tokens.filter(t => {
    return isFrom(t, summoner) && sources.includes(t.flags[MODULE_ID].source) && (distance(token, t) <= REACH);
  });
  if ( !near.length ) throw new Error("SF2ESUMMONS.Error.NothingNear");
  const selected = near.filter(t => t.object?.controlled);
  const [found, ...others] = selected.length ? selected : near;
  if ( others.length ) throw new Error("SF2ESUMMONS.Error.SelectOne");
  return found;
}

async function reposition(card, sources) {
  const token = target(card, sources);
  const range = 30 + (10 * Math.max(0, Math.floor(card.summoner.level / 5) - 1));
  const [position] = await place({ item: card.item, token, range, row: {}, viewer: card.token },
    { name: token.name, img: token.texture.src, size: token.actor.size });
  if ( !position ) return;
  // Core stops a blink at a wall, but what teleports needs only a place that the Mechanic can see
  const moved = await token.move({ ...position, action: "blink" },
    { constrainOptions: { ignoreWalls: true, ignoreCost: true } });
  if ( !moved ) throw new Error("SF2ESUMMONS.Error.NotMoved");
}

const ACTIONS = {
  /** The damage and the save are the card's. At 0 HP the turret goes back to the rig like any other time. */
  SelfDestruct: card => target(card, [DEPLOY_TURRET]).actor.update({ "system.attributes.hp.value": 0 }),
  Detonate: card => ask("remove", card, { token: target(card, [DEPLOY_MINE]).uuid }),
  Reposition: card => reposition(card, [DEPLOY_MINE, DEPLOY_TURRET]),
  RepositionMine: card => reposition(card, [DEPLOY_MINE])
};

/** The cards that act on a turret or mine already on the map get their buttons. */
export function onRenderControls(message, html) {
  if ( !message.isAuthor && !game.user.isGM ) return;
  const card = readOrigin(message);
  for ( const name of CONTROLS[card?.source] ?? [] ) {
    addButton(html, name, ({ currentTarget: button }) => attempt(card.item, async () => {
      button.disabled = true;  // A double click would remove two mines
      try {
        await ACTIONS[name](card);
      } catch(error) {
        button.disabled = false;
        throw error;
      }
      if ( name.startsWith("Reposition") ) button.disabled = false;
    }));
  }
}

/** What is stored while the turret is in the rig. Full HP is stored as nothing, so that it grows with the level. */
function store(summoner, hp, max) {
  if ( hp < max ) return summoner.setFlag(MODULE_ID, "turret", { hp });
  if ( summoner.flags[MODULE_ID]?.turret ) return summoner.unsetFlag(MODULE_ID, "turret");
}

/** The token had the turret's HP, and it is about to go. */
export function onPreDeleteToken(token) {
  const { source, summoner: uuid } = token.flags[MODULE_ID] ?? {};
  if ( (source !== DEPLOY_TURRET) || !token.actor ) return;
  const summoner = fromUuidSync(uuid, { strict: false });
  if ( !summoner || !isFrom(token, summoner) ) return;
  const { value, max } = token.actor.hitPoints;
  store(summoner, value, max);
}

/** At the end of the Mechanic's turn, a turret in the rig regains 5 HP. */
export function onEndTurn({ actor }) {
  const stored = actor?.flags[MODULE_ID]?.turret?.hp;
  if ( (stored === undefined) || runningOf(DEPLOY_TURRET, actor).length ) return;
  store(actor, stored + 5, turretHP(actor));
}

/** The daily preparations repair the turret, in the rig or on the map. */
export async function onTurretRest(actor) {
  for ( const token of tokensOf(runningOf(DEPLOY_TURRET, actor)) ) {
    await token.actor.update({ "system.attributes.hp.value": token.actor.hitPoints.max });
  }
  await store(actor, 1, 1);
}

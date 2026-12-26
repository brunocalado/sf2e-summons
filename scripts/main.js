/*!
 * SF2e Summons
 * 2026 https://github.com/brunocalado
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License version 3.
 */

import { MODULE_ID } from "./constants.js";
import { api } from "./api.js";
import { onCreateChatMessage, onRenderChatMessage, refreshCards } from "./card.js";
import { ensureCarriers } from "./carriers.js";
import { onActorContextOptions } from "./companions.js";
import { onCandidates, onCheck, onCompanion, onRemove, onSummon } from "./gm.js";
import { endWithTurn, onRenderReminder, onRest, onUpdateActor, remind, sweep } from "./lifetime.js";
import { onEndTurn, onPreDeleteToken, onRenderControls, onTurretRest } from "./mechanic.js";

Hooks.once("init", () => {
  CONFIG.queries[`${MODULE_ID}.candidates`] = onCandidates;
  CONFIG.queries[`${MODULE_ID}.check`] = onCheck;
  CONFIG.queries[`${MODULE_ID}.summon`] = onSummon;
  CONFIG.queries[`${MODULE_ID}.remove`] = onRemove;
  CONFIG.queries[`${MODULE_ID}.companion`] = onCompanion;
  game.modules.get(MODULE_ID).api = api;
});

Hooks.once("ready", async () => {
  if ( !game.user.isActiveGM ) return;
  await ensureCarriers();
  sweep();
});

Hooks.on("getActorContextOptions", onActorContextOptions);
Hooks.on("createChatMessage", onCreateChatMessage);
Hooks.on("renderChatMessageHTML", onRenderChatMessage);
Hooks.on("renderChatMessageHTML", onRenderReminder);
Hooks.on("renderChatMessageHTML", onRenderControls);
for ( const name of ["createItem", "updateItem", "deleteItem"] ) Hooks.on(name, item => refreshCards(item));
Hooks.on("updateActor", onUpdateActor);
Hooks.on("pf2e.startTurn", remind);  // The system calls it on the active GM's client only
Hooks.on("pf2e.endTurn", onEndTurn);  // Likewise
Hooks.on("pf2e.endTurn", endWithTurn);  // Likewise
Hooks.on("pf2e.restForTheNight", onRest);
Hooks.on("pf2e.restForTheNight", onTurretRest);
Hooks.on("preDeleteToken", onPreDeleteToken);
// A scene takes its tokens away without a preDeleteToken for each
Hooks.on("preDeleteScene", scene => scene.tokens.forEach(onPreDeleteToken));

// An unlinked summoner takes its effects away without a deleteItem, so each kind of parent is heard too
for ( const name of ["deleteItem", "deleteToken", "deleteActor", "deleteScene"] ) Hooks.on(name, () => sweep());

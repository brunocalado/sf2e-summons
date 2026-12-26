/*!
 * SF2e Summons
 * 2026 https://github.com/brunocalado
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License version 3.
 */

import { MODULE_ID, TOOLKIT_ID } from "./constants.js";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;
const { SearchFilter } = foundry.applications.ux;

/** What a creature is good for, in one line. A flier may have no Speed on land. */
function numbersOf({ ac, hp, speeds }) {
  const others = speeds.otherSpeeds.map(({ type, value }) => {
    return `${game.i18n.localize(`PF2E.Actor.Speed.Type.${type.capitalize()}`)} ${value}`;
  });
  return game.i18n.localize("SF2ESUMMONS.Picker.Numbers",
    { ac, hp, speeds: [speeds.value, ...others].filterJoin(", ") || 0 });
}

/** The list of creatures a card may bring. */
export class SummonPicker extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    classes: [MODULE_ID, TOOLKIT_ID, "sf-window", "themed", "theme-dark", "summon-picker"],
    window: { icon: "fa-solid fa-paw", resizable: true },
    position: { width: 460, height: 560 },
    actions: { choose: this.prototype._onChoose }
  };

  static PARTS = {
    list: { template: `modules/${MODULE_ID}/templates/picker.hbs`, scrollable: [".creatures"] }
  };

  #creatures;
  #empty;
  #resolve;

  #search = new SearchFilter({
    inputSelector: "input[type=search]",
    contentSelector: ".creatures",
    callback: (_event, query, rgx, content) => {
      for ( const row of content.children ) {
        row.hidden = !!query && !rgx.test(SearchFilter.cleanQuery(row.dataset.name));
      }
    }
  });

  constructor({ creatures, empty, resolve, ...options }) {
    super(options);
    this.#creatures = creatures;
    this.#empty = empty;
    this.#resolve = resolve;
  }

  /**
   * Ask the player for a creature.
   * @param {{id: string, title: string, creatures: object[], empty: string|null}} data
   *   `id`: of the chat message. `empty`: what to say in place of an empty list.
   * @returns {Promise<string|null>} The `value` chosen, or null when the window is closed or was
   *                                 already open for this card.
   */
  static async choose({ id, title, creatures, empty }) {
    const appId = `${MODULE_ID}-picker-${id}`;
    const open = foundry.applications.instances.get(appId);
    if ( open ) {
      open.bringToFront();
      return null;
    }
    return new Promise((resolve, reject) => {
      const position = empty ? { height: "auto" } : {};
      new this({ id: appId, window: { title }, position, creatures, empty, resolve }).render({ force: true }).catch(reject);
    });
  }

  /** @inheritDoc */
  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const { actorSizes, creatureTraits } = CONFIG.PF2E;
    context.empty = this.#empty;
    context.creatures = this.#creatures.map(c => {
      if ( c.label ) return { ...c, name: game.i18n.localize(c.label) };  // One body in several sizes or numbers
      const size = game.i18n.localize(actorSizes[c.size]);
      const details = c.speed ?? c.traits.map(t => game.i18n.localize(creatureTraits[t] ?? t)).join(", ");
      return { ...c, details: `${size} · ${details}`, numbers: c.speeds ? numbersOf(c) : null };
    });
    return context;
  }

  /** @inheritDoc */
  async _onRender(context, options) {
    await super._onRender(context, options);
    this.#search.bind(this.element);
  }

  /** @inheritDoc */
  _onClose(options) {
    super._onClose(options);
    this.#resolve(null);  // Does nothing after a choice: a promise settles once
  }

  _onChoose(_event, target) {
    this.#resolve(target.dataset.value);
    this.close();
  }
}

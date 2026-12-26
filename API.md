# SF2e Summons scripting API

For macros and other modules. It lets a script plan a summon before the spell is cast, check the plan later, and carry it out with the card of the cast, without opening a window the second time. It also lists, sustains and dismisses what a character has on the map.

```js
const api = game.modules.get("sf2e-summons").api; // set on "init"
api.apiVersion; // 1
```

Check `apiVersion` before relying on the rest. A change that breaks callers raises it and is noted in the changelog.

## How it works

- A script asks for the same things a user could ask for on screen, and the active GM's client judges them in the same way. A player gets answers only for the actors they own.
- A summon always needs the chat card of the cast, sent by the user who calls. There is no way to summon without one, because then any player could bring creatures that nobody paid for.
- A plan is plain JSON, so it can be stored in a flag and used after a reload. It reserves nothing. Use `check` when time has passed.
- `item` is the item on the actor, not one from a compendium. `token` is a `TokenDocument`. `message` is a `ChatMessage`. Effects and tokens come back as UUIDs.
- `options`, `plan`, `check`, `summon`, `sustain` and `dismiss` return a Promise.
- What the module refuses is an `Error` whose `message` is a localization key from the table of reasons below. `check` returns the key instead of throwing it.

## An example

```js
// Before the cast: the user chooses and places
const token = canvas.tokens.controlled[0].document;
const item = token.actor.items.getName("Summon Animal");
const plan = await api.plan({ item, rank: 3, token });

// Later: cast the spell and carry the plan out with its card
if ( plan && (await api.check(plan)).ok ) {
  Hooks.once("sf2e-summons.preSummon", message => {
    api.summon({ message, plan }).catch(error => ui.notifications.error(error.message, { format: { spell: item.name } }));
    return false; // Keep the picker closed
  });
  await item.spellcasting.cast(item, { rank: plan.rank });
}
```

## Methods

### `canSummon(item)`

Whether the item brings something that can be planned. It answers at once. It is false for a spell whose rank the sheet cannot prove, such as one in a spell gem: the GM is asked about those when they are used, so they have no plan. It is also false for a player when the ability is only for the GM.

### `options(item, { rank, token })`

What the user would choose among, in the order of the list. Without `rank`, the rank the item has on the sheet. Without `token`, the token of the actor on the scene being viewed.

```js
[{ value: "Compendium.sf2e.alien-core-bestiary.Actor.H53Dsx2DYmd9hBIn", name: "Khefak", img: "...", level: -1, size: "med", book: "...", traits: ["animal"], ac: 15, hp: 7, speeds: { value: 20, otherSpeeds: [{ type: "burrow", value: 5 }, { type: "climb", value: 20 }] } }]
```

`value` is what goes in the `choice` of a plan, and `name` is always there. The other fields depend on what is being chosen: a size or a number of turrets has no level, and a vehicle has the text `speed` in place of `traits`, `ac`, `hp` and `speeds`. In `speeds`, `value` is the Speed on land, which may be 0 or `null`. The list is empty when there is nothing to choose, as with Phantasmal Minion, and also when no creature fits the rank.

### `plan({ item, rank, token })`

Opens the list, if there is something to choose, and then the placement on the canvas. Returns the plan, or `null` if the user gave up.

```js
{
  item: "Actor.3UdVEkD1i9SFPOmH.Item.qzPrMPAIZ2ub3fXl",
  rank: 3,                     // null for an item that is not a spell
  token: "Scene.egryRH2NnYfx3EUF.Token.sh2PYeig96Mdkm2N",
  choice: "Compendium.sf2e.alien-core-bestiary.Actor.ayBt83OQhuO9gGX7",
  positions: [{ x: 1000, y: 1100, elevation: 0 }]
}
```

`positions` are the top left corners of the tokens, in canvas pixels, one for each token that comes. A script may write a plan itself. When there is nothing to choose, `choice` is `"built"` or the UUID of the one creature, so take it from a plan that `plan` returned.

### `check(plan)`

Whether the plan could be carried out at this moment. It returns `{ ok: true }` or `{ ok: false, reason }`, and creates nothing. A space that a creature takes up is not a reason.

### `summon({ message, plan })`

Carries out a plan with the card of its cast. The card decides the spell, the rank and the summoner, and only `choice` and `positions` are taken from the plan. Returns `{ effect, tokens }`.

`effect` is `null` for the creatures that stay when their summoner is gone (Detach Cluster and Leave Behind). Calling it again with a card whose summon is still on the map returns the same one, except for mines, where each call places more.

### `list(actor)`

What the actor has on the map, one entry for each effect. It answers at once.

```js
[{ effect: "Actor.3UdVEkD1i9SFPOmH.Item.UDKtclvRaZ85vAQb", tokens: ["Scene.egryRH2NnYfx3EUF.Token.rFuU1wyk3DKFt6tQ"], sustained: true, renewed: false, rounds: 10 }]
```

`sustained` tells whether it has to be sustained. `renewed` tells whether it already lasts past the end of the summoner's current turn, because it was cast or sustained in it or does not end with a turn. `rounds` is how many rounds it can still be sustained for, or `null` when it has no such limit. It is 0 for a spell that names no maximum and is past its ten minutes, which can still be sustained. Creatures that have no effect, and familiars, pets and drones placed from the Actors tab, are not listed.

### `sustain(effect)`

Keeps a summon until the end of the summoner's next turn. `effect` is the UUID from `list`. Returns `false` when it has reached its maximum. A spell that names no maximum has the ten minutes of the general rule: past them it still returns `true`, and the user is told. The action is not spent for you.

### `dismiss(effect)`

Ends a summon and takes its tokens off the map. It needs a user who owns the summoner.

## Hooks

| Hook | Arguments | When |
| --- | --- | --- |
| `sf2e-summons.preSummon` | `message` | A spell was cast and its list is about to open, on the client of the user who cast it. Return `false` to keep it closed. The card keeps its **Summon** button. |
| `sf2e-summons.summoned` | `{ message, effect, tokens }` | A summon was carried out, on the client that asked for it. |

## Reasons

Each is a key under `SF2ESUMMONS.Error`. The text of some takes `spell`, the name of the item.

| Reason | Meaning |
| --- | --- |
| `NoGM` | No GM is connected. |
| `NoPermission` | The user's role lacks the Query Users permission. |
| `NoAnswer` | The GM's client did not answer in time. |
| `NotACard` | The item, the card or the plan is not of something the module supports, or the item is gone. |
| `NotYourCard` | The card is another user's, or the ability is only for the GM. |
| `NotYourCharacter` | The user does not own the summoner, or the item is not on it. |
| `NoToken` | The summoner's token is missing. |
| `OtherScene` | The summoner's token is not on the scene being viewed, so nothing can be placed. |
| `BadRank` | The rank is above what the sheet allows, or cannot be proved. |
| `Declined` | The GM said no to a spell cast from an item. |
| `Used` | The summon of this card already ended. Only a GM can use the card again. |
| `AlreadyPlaced` | The summoner can have one at a time, and it is on the map. |
| `FourMinions` | The summoner has four minions. |
| `Limit` | The summoner has as many of these as the text allows. |
| `MineLimit` | The Mechanic has as many mines as their level allows. |
| `TurretDown` | The Mechanic's turret is at 0 HP. |
| `NoClassDC` | The Mechanic has no class DC to give the turret its numbers. |
| `BadCreature` | The choice is not among the options. |
| `BadNumber` | The number of positions does not match the choice. |
| `OutsideScene` | A position is outside the scene. |
| `NoRange` | The range of the item cannot be read. |
| `TooFar` | A position is out of range. |
| `NoLine` | A wall is in the way. |
| `SamePlace` | Two of the positions overlap. |
| `FirstTooFar`, `TooFarApart`, `TooClose` | The positions do not keep the distances the text asks for. |
| `NotCreated` | Foundry refused to create the tokens. Nothing was left behind. |
| `NotSustained` | The effect is not one that can be Sustained. |
| `Gone` | The effect is not on the map any more. |

## Flags

These can be read. Writing them is not supported. The scope is `sf2e-summons`.

| Document | Flag | Holds |
| --- | --- | --- |
| Effect on the summoner | `source` | UUID of the spell or item in its compendium. |
| | `message` | Id of the card. |
| | `rank` | Rank of the spell, or `null`. |
| | `until` | World time of its maximum, or `null`. |
| | `advised` | Whether that maximum is the general ten minutes, which `sustain` reports and does not enforce. |
| | `turn` | Encounter and round in which it was last renewed, `{ encounter, round }`, or `null` outside a combat. |
| | `sustained` | How many times it was Sustained, or absent when it never was. |
| Token on the map | `source` | The same as on the effect. |
| | `summoner` | UUID of the summoner's actor. |
| | `effect` | UUID of the effect, or absent when it has none. |
| Summoner's actor | `tokens` | Ids of the tokens brought for it. A token whose id is not here does not count as this summoner's. |
| Chat message | `effect` | UUID of the effect its summon created, which stays after the effect is gone. |
| | `remind` | On a Sustain reminder: UUID of its effect. |
| | `sustained` | On a Sustain reminder: how many times the effect had been Sustained when it was posted. |

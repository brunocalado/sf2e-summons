# SF2e Summons

A player casts Summon Animal, the slot is spent, and then the game waits. The GM has to find a creature, import it, drop it on the map, give the player control of it and remember to delete it later.

SF2e Summons does that part. The player who casts the spell gets a list of the creatures it can bring, picks one and clicks where it appears. The creature belongs to that player while the spell lasts, and leaves the map when the spell ends.

[![Buy Me a Coffee](https://img.shields.io/badge/Buy_Me_a_Coffee-Donate-FFDD00?style=for-the-badge&logo=buy-me-a-coffee&logoColor=black)](https://buymeacoffee.com/mestredigital) [![More Modules](https://img.shields.io/badge/Foundry%20VTT-More%20Modules-red?style=for-the-badge&logo=gamepad)](https://mestredigital.online/pages/projetos-en)

**[Read the user guide](docs/WIKI.md)**

## What it does

- **Summon spells.** The list has the common creatures of the system's own bestiaries that fit the spell and its rank.
- **Placement.** You click inside the highlighted range. A place that is too far or behind a wall is refused. If another creature takes up the space, a message says so and a second click uses it anyway.
- **Duration.** In combat, the player gets a private message at the start of the turn, with **Sustain** and **Dismiss**. The creature leaves when the spell ends or when it drops to 0 HP.
- **Creatures with fixed statistics.** Phantasmal Minion, Junkbot, Illusory Creature, images of the caster and others appear with their numbers filled in.
- **Turrets, lights and markers.** Build Sentries, Light, Scouting Eye, the wormholes and others work the same way, as objects that take no side in the fight.
- **The Mechanic.** The turret and the mines are deployed, moved and recalled from the cards of their actions.
- **Companions.** Players put their own familiar, pet or drone on the map without asking the GM.
- **Creatures that call others.** Four abilities of the bestiaries have a button for the GM.

The guide has the [full list of spells and abilities](docs/WIKI.md#supported-spells-and-abilities), and [what is left to the table](docs/WIKI.md#what-you-still-do-by-hand).

## Installation

It needs Foundry VTT v14 (build 14.371 or later) and the Starfinder 2e system 1.7.2 or later. It also requires the SF2e Toolkit module, which holds the colours, fonts and chat cards that the SF2e modules share.

A GM must be connected, because players cannot create tokens on their own. The GM only has something to click when the spell comes from an item, such as a spell gem.

## Quick start

1. Put the caster's token on the scene and cast the spell from the character sheet. The list opens by itself.
2. Choose a creature.
3. Click inside the highlighted area. **Escape** cancels.
4. In combat, click **Sustain** each turn to keep the creature.

If you close the list or cancel, nothing is lost: the card in the chat keeps a **Summon** button until the creature arrives. An effect on the caster stands for the spell, and removing it sends the creature away at once.

The [user guide](docs/WIKI.md) explains each part, and what to do when something goes wrong.

## For developers

A script can plan a summon before the spell is cast, carry it out later without opening a window, and list, sustain or dismiss what is on the map. The functions, hooks and flags are in [API.md](API.md).

The [changelog](CHANGELOG.md) lists what changed in each version.

## License and credits

- The code is under the GNU General Public License version 3. See [LICENSE](LICENSE).
- The module ships no art or fonts of its own. [docs/ASSETS.md](docs/ASSETS.md) says where the ones it uses come from.

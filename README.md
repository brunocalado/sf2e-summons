# SF2e Summons

A player casts Summon Animal, the slot is spent, and then the game waits. The GM has to find a creature, import it, drop it on the map, give the player control of it and remember to delete it later.

SF2e Summons does that part. The player who casts the spell gets a list of the creatures it can bring, picks one and clicks where it appears. The creature belongs to that player while the spell lasts, and leaves the map when the spell ends.

![A player picks the creature to summon from a list that shows its level, traits, AC, HP and Speeds](docs/picker.webp)

[![Buy Me a Coffee](https://img.shields.io/badge/Buy_Me_a_Coffee-Donate-FFDD00?style=for-the-badge&logo=buy-me-a-coffee&logoColor=black)](https://buymeacoffee.com/mestredigital) [![More Modules](https://img.shields.io/badge/Foundry%20VTT-More%20Modules-red?style=for-the-badge&logo=gamepad)](https://mestredigital.online/pages/projetos-en)

**[Read the user guide](docs/WIKI.md)**

## What it does

- The list for a summon spell has the common creatures of the system's own bestiaries that fit the spell and its rank.
- You place the creature by clicking inside the highlighted range. A place that is too far or behind a wall is refused. If another creature takes up the space, a message says so and a second click uses it anyway.
- In combat, the player gets a private message at the start of the turn, with **Sustain** and **Dismiss**. The creature leaves when the spell ends or when it drops to 0 HP.
- Phantasmal Minion, Junkbot, Illusory Creature, images of the caster and others appear with their numbers filled in.
- Build Sentries, Light, Scouting Eye, the wormholes and others work the same way, as objects that take no side in the fight.
- The turret and the mines of the Mechanic are deployed, moved and recalled from the cards of their actions.
- Players put their own familiar, pet or drone on the map without asking the GM.
- Four abilities of the bestiaries that call other creatures have a button for the GM.

![The highlighted range around the caster while the player chooses where the creature appears](docs/placement.webp)

The guide has the [full list of spells and abilities](docs/WIKI.md#supported-spells-and-abilities), and [what is left to the table](docs/WIKI.md#what-you-still-do-by-hand).

## Installation

In Foundry's setup screen, open **Add-on Modules**, click **Install Module** and paste this manifest link:

```
https://github.com/brunocalado/sf2e-summons/releases/latest/download/module.json
```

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

A script can plan a summon before the spell is cast, carry it out later without opening a window, and list, sustain or dismiss what is on the map. The functions, hooks and flags are in [docs/API.md](docs/API.md).

The [changelog](CHANGELOG.md) lists what changed in each version.

## License

The code is under the GNU General Public License version 3. See [LICENSE](LICENSE). The ORC License and Paizo's Community Use Policy below cover only the Paizo material the module uses: the rules and statistics it automates and the names it mentions. They do not apply to the code.

The module ships no art, fonts or sounds of its own. [docs/ASSETS.md](docs/ASSETS.md) says where the ones it uses come from.

ORC Notice: This product is licensed under the ORC License located at the Library of Congress at TX 9-307-067 and available online at various locations including [paizo.com/orclicense](https://paizo.com/orclicense), [azoralaw.com/orclicense](https://azoralaw.com/orclicense), and others. All warranties are disclaimed as set forth therein.

This product is based on the following game products:

*Starfinder Player Core* © 2025 Paizo Inc. Authors: Jessica Catalan, Thurston Hillman, Jenny Jarzabski, Mike Kimmel, and Dustin Knight.

*Starfinder Alien Core* © 2025 Paizo Inc. Authors: Kate Baker, Lau Bannenberg, Rigby Bendele, Vishesh Bhartiya, Joseph Blomquist, Jeremy Blum, Tineke Bolleman, Brent Bowser, Michael Bramnik, Patrick Brennan, Charlie Brooks, Jessica Catalan, Brite Cheney, Jeremy Corff, Caryn DiMarco, Anthony Dollinger, Steve Fidler, Kim Frandsen, Andrew D. Geels, Basheer Ghouse, Sen H.H.S., Katrina Hennessy, Thurston Hillman, Joan Hong, Jenny Jarzabski, Sara Jeffers, Mikko Kallio, Lysle Kapp, Mike Kimmel, Dustin Knight, Cole Kronewitter, Mahpiya, Letterio Mammoliti, Randal Meyer, Jacob W. Michaels, Matt Morris, Dennis Muldoon, Quinn Murphy, Elizabeth V Nold, Chesley Oxendine, Emily Parks, Glen Parnell, Randy Price, Kyle T. Raes, Jessica Redekop, Erin Roberts, James Rodehaver, David N. Ross, Pidj Sorensen, Joel Southall, Kendra Leigh Speedling, Drew Taylor, Sam W Tennyson, Jalen Todd, Ruvaid Virk, Viditya Voleti, Christopher Wasko, Nicholas Wasko, Jackson Wery, Shan Wolf, and Basil Wright.

*Starfinder Tech Core* © 2026 Paizo Inc. Authors: James Abendroth, Alexander Augunas, Kate Baker, James Beck, Vishesh Bhartiya, Harry Bigle, Joseph Blomquist, Tineke Bolleman, Jessica Catalan, Brite Cheney, John Curtin, Alison Cybe, Kim Frandsen, Sasha Laranoa Harving, Dustin Knight, Derry Luttrell, Mahpiya, Randal Meyer, Solomon St. John, Tony Saunders, Abbey Schnell, Sam W Tennyson, Aras Yazgan.

*Starfinder Galactic Ancestries* © 2026 Paizo Inc. Authors: Kate Baker, Rigby Bendele, Brent Bowser, Michael Bramnik, Jessica Catalan, John Compton, John Curtin, Anthony Dollinger, Ivis K. Flanagan, John Godek III, Thurston Hillman, Jenny Jarzabski, Mike Kimmel, Dustin Knight, Derry Luttrell, Jessica Redekop, Tony Saunders, Abbey Schnell, Sam W Tennyson, and Linda Zayas-Palmer.

*Starfinder Absalom Station* © 2026 Paizo Inc. Authors: James Beck, Rigby Bendele, Conner Berkheiser, Joseph Blomquist, Anthony Dollinger, Brooke Erickson, Sen H.H.S., Sasha Laranoa Harving, Jenny Jarzabski, Jason Keeley, Derry Luttrell, Marceline Miller, Quinn Murphy, Dave Nelson, Erin Roberts, Kendra Leigh Speedling, Christopher Wasko, Alex White, Shan Wolf, Isis Wozniakowska, and Aras Yazgan.

*Starfinder Guilt of the Grave World Adventure Path* © 2025 Paizo Inc., Author: Michael Bramnik.

*Starfinder Murder in Metal City Deluxe Adventure* © 2025 Paizo Inc., Author: Jenny Jarzabski.

*Starfinder Secrets of the Swarm Adventure Path* © 2026 Paizo Inc. Authors: Kate Baker, Joan Hong, Letterio Mammoliti, Matt Morris, Dennis Muldoon, Emily Parks, and Sam W Tennyson, with Mike Kimmel.

SF2e Summons uses trademarks and/or copyrights owned by Paizo Inc., used under Paizo's Community Use Policy ([paizo.com/licenses/communityuse](https://paizo.com/licenses/communityuse)). We are expressly prohibited from charging you to use or access this content. SF2e Summons is not published, endorsed, or specifically approved by Paizo. For more information about Paizo Inc. and Paizo products, visit [paizo.com](https://paizo.com).

## 🧰 My Starfinder 2e Modules

| Module | Description |
| :--- | :--- |
| 🧑‍🚀 [**Character Builder**](https://github.com/brunocalado/sf2e-builder) | Creates a character in one window, from ancestry to equipment, and plans levels 2 to 20. |
| ⚔️ [**Combater**](https://github.com/brunocalado/sf2e-combater) | Counts actions and reactions, suggests full turns, and records what the party knows about each enemy. |
| ☢️ [**Hazarder**](https://github.com/brunocalado/sf2e-hazarder) | Runs hazards: their turns, their actions, and the checks that disable them. |
| 📜 [**Quick Rules**](https://github.com/brunocalado/sf2e-quickrules) | One search for every rule, condition, action, trait, spell and item. |
| 🚀 [**Starship Battle**](https://github.com/brunocalado/sf2e-sbattle) | Tactical starship combat, with the crew at their stations and a sensor map. |
| 🎲 [**Stellar Rolls**](https://github.com/brunocalado/sf2e-stellar-rolls) | The GM asks for a check, and everyone watches the dice land on a 3D table made from the map. |
| 🛒 [**Store**](https://github.com/brunocalado/sf2e-store) | A shop window where players search, buy and sell the official equipment. |
| 🐾 [**Summons**](https://github.com/brunocalado/sf2e-summons) | Puts summoned creatures on the map and removes them when the spell ends. |
| 🎨 [**Toolkit**](https://github.com/brunocalado/sf2e-toolkit) | The look shared by these modules. It does nothing alone; the others require it. |
| 👁️ [**Visioner**](https://github.com/brunocalado/sf2e-visioner) | Tracks who can see whom, and how much cover each target has. |

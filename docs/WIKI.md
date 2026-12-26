# SF2e Summons user guide

SF2e Summons puts on the map what a spell, a feat or an ability brings: creatures, turrets, mines, lights and wormholes. It gives them to the right player and takes them away when they end.

This guide starts with a short first summon. After that, each section covers one part of the module, so you can jump to what you need.

- [Install](#install)
- [Your first summon](#your-first-summon)
- [Choose a creature](#choose-a-creature)
- [Place it on the map](#place-it-on-the-map)
- [Keep it, dismiss it or lose it](#keep-it-dismiss-it-or-lose-it)
- [Spell gems and other items](#spell-gems-and-other-items)
- [NPCs](#npcs)
- [Creatures with fixed statistics](#creatures-with-fixed-statistics)
- [Turrets, lights and markers](#turrets-lights-and-markers)
- [The Mechanic's turret and mines](#the-mechanics-turret-and-mines)
- [Familiars, pets and drones](#familiars-pets-and-drones)
- [Creatures that call others](#creatures-that-call-others)
- [Supported spells and abilities](#supported-spells-and-abilities)
- [What you still do by hand](#what-you-still-do-by-hand)
- [Settings and permissions](#settings-and-permissions)
- [Troubleshooting](#troubleshooting)

## Install

You need Foundry VTT v14 (build 14.371 or later) and the Starfinder 2e system 1.7.2 or later. The module also requires **SF2e Toolkit**, which holds the colours, fonts and chat cards that the SF2e modules share.

1. In Foundry's setup screen, open **Add-on Modules**, click **Install Module** and paste this link in **Manifest URL**:

```
https://github.com/brunocalado/sf2e-summons/releases/latest/download/module.json
```

2. If Foundry does not install SF2e Toolkit with it, install it the same way from its own link, `https://github.com/brunocalado/sf2e-toolkit/releases/latest/download/module.json`.
3. Launch your world, open **Manage Modules** and enable **SF2e Summons**. Foundry then asks to enable SF2e Toolkit with it, and lists the other SF2e modules you have installed. Untick the ones you do not want.
4. Keep a GM connected while you play. Players cannot create tokens on their own, so the GM's Foundry does it for them. In most cases the GM has nothing to click.

## Your first summon

1. Put the caster's token on the scene.
2. Cast Summon Animal from the character sheet. A list of creatures opens by itself.
3. Click a creature.
4. Click a place inside the highlighted area. The creature appears there, and the player who cast the spell controls it.
5. In combat, a private message arrives at the start of each of the caster's turns. Click **Sustain** to keep the creature, or **Dismiss** to send it away.

If you close the list or cancel the placement, nothing is lost. The card in the chat keeps a **Summon** button until the creature arrives. If you only send the spell to chat without casting it, use the same button.

## Choose a creature

The list has the common creatures of the system's own bestiaries that fit the spell and its rank. Each row shows the level, the size, the traits, the AC, HP and Speeds, and the book. Use the search box to find one by name or by trait.

![The list of creatures for Summon Animal, with the search box on top](picker.webp)

The highest level depends on the rank of the spell:

| Rank | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Highest level | -1 | 1 | 2 | 3 | 5 | 7 | 9 | 11 | 13 | 15 |

Summon Dragon only lists dragons that match the tradition of the caster.

### Spells with few creatures

Some spells have little to choose from. These numbers are for version 1.7.2 of the system and grow with it.

| Spell | Creatures by rank |
| --- | --- |
| Summon Plant or Fungus | None at rank 1, 3 at rank 2 |
| Summon Undead | 1 at rank 1, 7 at rank 2 |
| Summon Giant | None at rank 5, 1 at rank 6, 4 at rank 10 |
| Summon Celestial | 1 at rank 5, 3 from rank 7 |
| Summon Monitor | 1 from rank 5 to 9, 2 at rank 10 |
| Summon Dragon | 1 at rank 5 in every tradition, 6 at rank 10 |

When a list is empty, it says so and tells you the first rank that has a creature.

## Place it on the map

The area you can use is highlighted around the caster, up to 120 feet. Click to place, and use right-click or **Escape** to give up.

![The highlighted range around the caster while the player chooses where the creature appears](placement.webp)

A place is refused when:

- it is farther than the range of the spell
- a wall is in the way
- it is outside the scene
- two parts of the same spell are too close together or too far apart

If a creature, a turret or a Junk Barricade already takes up the space, the first click says so and a second click there uses it anyway. A Tiny creature shares a space without a word, unless a summon spell brings the newcomer. Hidden creatures are ignored, so the message never gives one away.

You must be looking at the scene and level where the caster's token is.

Hold the pointer over a creature of yours to see its name and its HP bar. The other players do not see them.

## Keep it, dismiss it or lose it

An effect on the caster stands for the spell. When it ends the creature leaves with it, and removing the effect sends the creature away at once.

**Sustain.** The private message at the start of the turn shows how many rounds are left and reminds you of the rules for summoned creatures. **Sustain** keeps the creature until the end of the next turn. If nobody clicks it, the spell ends with that turn. After the click the button says **Sustained** for everybody who got the message, and when the creature has left, both buttons are off. Most of these spells last one minute at most, even if you Sustain them. Where a spell names no maximum, the rules allow ten minutes: a message tells you when they are over, and the creature stays if you Sustain it.

![The private Sustain reminder in the chat, with the rounds left and the Sustain and Dismiss buttons](sustain.webp)

**The creature also leaves when it drops to 0 HP.**

**Four minions.** A character can have four at a time. A fifth is refused before the list opens.

**Actions.** The module does not count actions, so spending the action to Sustain is up to the table. With SF2e Combater active, the **Sustain** button spends it there and completes the step if you had planned it.

**If a summon ended by mistake,** the GM has a **Summon again** button on the card of the spell.

## Spell gems and other items

A spell gem is gone from the sheet once it is used, so nothing there proves its rank. The GM gets a question with the player, the character, the spell and the rank, and clicks **Allow** or **Refuse**. The player waits for the answer, for up to two minutes. If the GM refuses, nothing appears and the **Summon** button stays on the card.

## NPCs

A GM can cast these spells with an NPC in the same way. The creature takes the NPC's side and belongs to the GM. It leaves the map if the NPC's token is deleted.

## Creatures with fixed statistics

Some spells bring one thing and not a choice, such as Phantasmal Minion, a Junkbot or an image of the caster. No list opens for them. The next click places the token with the numbers of the rules already filled in.

- **Illusory Creature** asks only for a size. The larger sizes come with higher ranks.
- **Images of the caster** take the caster's name and picture, and their AC and saves when the text says so. The duplicate of Mislead and the Holographic Stand-In have no AC and no HP, so damage does nothing to them. Mislead does not make the caster invisible for you.
- **Animate Armor** comes with the elite adjustments from rank 5. The aerial adjustments are not applied, and a message tells you what they are.
- **Junkbot** always brings the basic minibot of Tech Core. The rules allow one active minibot at a time, so a message says so when the caster already has one from this module, and both stay.
- **The Servoshell minibot and the Homunculus Limb** are not spells. Send the item to chat and use its **Summon** button. While it is on the map the button reads **Put away**. Each character has one of each at a time.

## Turrets, lights and markers

These work the same way, but what appears is an object and not a creature. It takes no side in the fight, so it never flanks and is nobody's enemy. If the rules give it AC, HP or Hardness, it can be attacked and it is gone at 0 HP. The others only mark the place, and damage does nothing to them.

- **Build Sentries** asks for one, two or three turrets, one for each action you spend, and then for one click each. Escape cancels all of them. The spell gives no range, so the module uses 30 feet, which is how far a turret can fire.
- **Wormhole, Wormhole Warren and Liminal Hyperlink** take two clicks, at least 15 feet apart. The first one of Wormhole Warren goes next to the character.
- **Light** shines at the distance its rank gives. The rules allow four at a time. A fifth comes too, with a message: remove the effect of the one you want to end. They all go out when the character rests for the night.
- **Scouting Eye, Surveillance Vision and Seedpod Surveillance** let their owner see from where they are. The new token comes selected, and Foundry shows only what a selected token sees, so deselect it to see through the character too. A new Surveillance Vision replaces the old one.
- **Summon Drift Prophet and Summon Giant Robot** leave at the end of the next turn. Use Arrive when they appear and Depart when they go, both from the card of the spell.
- **Conjure Junkrod** lists the common vehicles that its rank allows, with their Speeds. Check there whether a vehicle goes by land, water or air, because the lower ranks do not allow all of them. The vehicle leaves when it is broken.

Damage, saves and healing stay on the cards of the spells. The module does not push or teleport anyone, and a light does not follow a creature unless you move it.

## The Mechanic's turret and mines

Send the action or feat to chat, and its card has the buttons. The character needs a class DC.

### Turret

| Card | Button | What it does |
| --- | --- | --- |
| Deploy Turret | **Deploy**, **Recall** | Places the turret within 30 feet, or takes it back to the rig |
| Reposition Exocortex | **Reposition** | Moves the turret, or a mine |
| Self-Destruct | **Turret to 0 HP** | Drops the turret to 0 HP |

![The card of Deploy Turret in the chat, with its Deploy button](mechanic.webp)

The turret keeps its damage while it is in the rig. It regains 5 HP at the end of each of your turns there, and is whole again after a rest. At 0 HP it goes back to the rig by itself, and it can't be deployed until it regains some.

Its Strike is not automated. Keep it as a weapon on the Mechanic's sheet.

### Mines

| Card | Button | What it does |
| --- | --- | --- |
| Deploy Mine, Double Deployment | **Deploy** | Places one mine or two, up to the limit for your level |
| Deploy Mine | **Collect all the mines** | Takes back every mine |
| Detonate Mine, Double Detonation | **Remove the detonated mine** | Takes the mine off the map after it goes off |
| Redeploy Munitions | **Reposition a mine** | Moves a mine. Use it once for each one |

One effect stands for all your mines, and they end when you rest. For a detonation, place the burst from the card first, and then use the button.

When you move a mine or the turret, walls do not stop it, but the Mechanic must see the place. If there is more than one within 150 feet, select the one you mean before you use the button.

## Familiars, pets and drones

A player can put their own companion on the map without asking the GM. Right-click the actor in the Actors tab and choose **Place on the map**, and later **Take off the map**. It works for a familiar and for any actor the player owns that has the minion trait, such as a drone. The GM doesn't have this option and drags the actor to the map as usual.

- The token goes within 30 feet of the token of its master. The rules don't give a number for this. The module does.
- A familiar knows whose it is. For any other companion, select the token of the character first, or the module uses the character assigned to the user.
- A companion keeps its HP, and nothing removes it at 0 HP.
- It counts toward the four minions a character can have.

## Creatures that call others

Four abilities in the bestiaries bring other creatures. Their cards have a **Summon** button that only the GM sees, and what comes fights on the side of the creature that called it. Nothing is added to the encounter for you.

| Ability | Creature | What it brings |
| --- | --- | --- |
| Detach Cluster | Caypin, Nursery Drone | A cluster next to the creature, and two at most |
| Leave Behind | Proog Swarm | One to four proogs. Move the swarm first, and then place them in the space it left |
| Generate Scamp | Rejuvenating Projector | Two scamps, which leave when you delete the projector's token or remove its effect |
| Deploy Drone | Security Sharpshooter | A drone with 15 HP and the AC and saves of its owner, which leaves with the sharpshooter |

The clusters and the proogs stay when the creature they came from is gone, and at 0 HP too.

## Supported spells and abilities

**A creature from a list:** Summon Animal, Summon Celestial, Summon Construct, Summon Dragon, Summon Elemental, Summon Entity, Summon Fey, Summon Fiend, Summon Giant, Summon Monitor, Summon Plant or Fungus, Summon Robot, Summon Undead.

**A creature with fixed statistics:** Animate Armor, Ghostly Carrier, Holographic Stand-In, Illusory Creature, Junkbot, Mislead, Phantasmal Minion, Project Image, the personal minibot of Servoshell and Firmware Enhancement, Homunculus Limb.

**An object, a light or a marker:** Build Booster Ring, Build Healing Station, Build Sentries, Build Shield Generator, Conjure Junkrod, Emoji Armament, Floating Flame, Judgment Cannon, Light, Liminal Hyperlink, Scouting Eye, Singularity Seed, Summon Drift Prophet, Summon Giant Robot, Surveillance Vision.

**Mechanic:** Deploy Turret, Deploy Mine, Double Deployment, Detonate Mine, Double Detonation, Self-Destruct, Reposition Exocortex, Redeploy Munitions.

**Feats:** Barricade, Junk Barricade, Momentum, Seedpod Surveillance, Singularity, Wormhole, Wormhole Warren.

## What you still do by hand

- Walls, such as Wall of Fire. They run along the borders of squares, and Foundry has its own tools to draw them.
- Areas. The cards of the system already have a button to place them.
- Rituals that call or make a creature, such as Create Undead or Planar Servitor. The GM decides who comes and on what terms.
- Magic that acts on a creature already on the map, such as Dominate or Bind Undead.
- Creatures that copy themselves or raise the dead, such as the Mutant Troll and the Akata. The body or the original is already there for the GM to use.
- Building the sheet of a drone. The module only puts on the map an actor that exists.
- Extra limits that come from a deity or from a feat. The system has no data for them, so a list may show more than the character can bring.

## Settings and permissions

The module has no settings. It has two requirements:

- **A connected GM.**
- **The Query Users permission** for the role of each player, in Foundry's **Configure Permissions** window.

The module creates a folder named **SF2e Summons** in the Actors tab, with the actors **Summoned Creature**, **Summoned Object** and **Summoned Vehicle**. The tokens it places are based on them. You don't need to open or change them, and if you delete them the module makes them again.

## Troubleshooting

**The list did not open when I cast the spell.**
Check that the caster has a token on the scene you are viewing, and that a GM is connected. Then use the **Summon** button on the card.

**"The caster had no token on the scene."**
Place the token, send the spell to chat again and use its **Summon** button.

**"Your role lacks the Query Users permission."**
The GM can turn it on for your role in Foundry's **Configure Permissions** window.

**"The GM's client did not answer."**
The GM's Foundry took too long. Try again. If it keeps happening, the GM should reload the page.

**"The caster already has four minions."**
Dismiss one, or remove its effect from the caster, and try again. Companions placed from the Actors tab also count.

**The creature left before its time.**
Nobody clicked **Sustain** in that turn. The GM can click **Summon again** on the card of the spell.

**The creature I want is not in the list.**
The list has only common creatures of the system's own bestiaries, up to the level that the rank allows. Creatures from your world or from other modules are not in it.

**"Nothing that … can use is within 150 feet."**
The Mechanic is too far from the mine or the turret, or none is on the map.

**I can only see through the eye I just placed.**
The new token is selected. Click an empty place on the map to deselect it.

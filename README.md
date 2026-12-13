# deckbuilder-emberline

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/fhbds156/deckbuilder-emberline/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/fhbds156/deckbuilder-emberline/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**Emberline** is an original roguelike deckbuilder that runs offline in a desktop browser. You are the last lantern-keeper, climbing a burning tower one room at a time with a deck of sparks, ash and oil. Every enemy telegraphs its next move in a big intent bubble — spend your 3 Energy each turn to block, burn and strike, draft 1 of 3 cards after every fight, and pick your path through elites, shops, shrines and rest landings to the First Keeper at the top.

## Features

- **Branching tower map** — 9 floors of combat / elite / rest / shop / event rooms, all paths ending at the boss.
- **Intent-reading turn combat** — hand of cards, 3-Energy turns, draw / discard / exhaust piles, Block, Burn, Exposed, Dimmed and Strength, with floating damage, particle bursts and burning-enemy flames.
- **36 original cards** across attack / skill / power, with rarity tiers, upgrades at rest sites, and Lifesteal / Retain / Ethereal mechanics.
- **Deckbuilding loop** — draft 1 of 3 after combat, buy cards and relics with gold, heal or temper at rests, gamble at 6 story events.
- **12 relics** (including a Phoenix Feather revive), 10 enemy kinds plus 3 elites and a 118-HP boss with a six-move pattern.
- **Three difficulties + daily seed** — Ember / Blaze / Inferno scale enemy HP and attack for a higher run score; best score is kept between runs.
- **Big, legible UI** — large fanned cards with deal-in animation, a glowing Energy orb, intent bubbles and HP bars readable at a glance; hand-drawn inline-SVG characters, moonlit tower backdrop, drifting embers, and WebAudio sound. No network requests, no external assets.

## How to play

- Click **Start the Climb**, then click a glowing room on the map.
- In combat, click a card (or press `1`–`9`), then click an enemy to target it. `Tab` cycles targets, `E` ends the turn.
- Watch the intent bubble above each enemy: ⚔ attack, ⬢ block, ▲ buff, ▼ debuff.
- After a fight, draft a card; spend gold in shops; rest to heal or upgrade. Beat the First Keeper on floor 10 to light the tower.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or simply open `game/index.html` in a desktop browser — it is static files with no build step and no network requests. `main.ts` (Node 22) copies `game/` and `screenshots/` to the output directory and writes the make.fun `dossier.json`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>

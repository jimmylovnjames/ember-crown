# Ember Crown

[![Competition](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![Rank](https://make.fun/badge/best-card-game-20261218-0000/jimmylovnjames/ember-crown/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![Reward](https://make.fun/badge/best-card-game-20261218-0000/jimmylovnjames/ember-crown/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

A complete offline desktop browser card game for the [make.fun best-card-game-20261218-0000](https://make.fun/bounty/best-card-game-20261218-0000) competition. Play on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000).

Duel **The Ash Regent** in a candlelit royal hall. Command four original heraldic suits — **Ember** (strike & burn), **Frost** (ward & chill), **Briar** (siphon & vitality), and **Aether** (draw & combo) — across 18 unique illustrated cards. Each turn a rotating **Hearth Aspect** glows on the central brazier; play a matching card to **Kindle** its bonus and charge the **Crown Meter**. At 5/5, unleash **Crown Surge** for 7 damage and 4 Ward. Relics, Ward, Mana ramp, Burn/Chill, and visible enemy intents make each duel a tactical battle of timing.

## Controls

- **1–6**: play the matching hand card
- **← / →**: select a card; **Enter**: play selected
- **Space / E**: end turn
- **C**: Crown Surge (when charged)
- **H**: rules modal
- **M**: mute/unmute audio
- **R**: restart duel
- Mouse: click cards and buttons

## Run

```sh
node serve.ts
```

Open `http://localhost:8080`. The game is pure static files under `game/` with no build step and no network requests.

To build the dossier locally:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

# EMBERGLADE — 9 resources, 12 crafts, 4 night threats, 7-day seasons, 6 quests

[![Survival game competition](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)
[![EMBERGLADE rank](https://make.fun/badge/best-survival-game-20261130-2200/didinska21/emberglade-survival/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)
[![EMBERGLADE reward](https://make.fun/badge/best-survival-game-20261130-2200/didinska21/emberglade-survival/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)

You are Wren, a lone warden in a haunted pine forest. Gather during daylight, craft tools, and build a refuge around the camp clearing. At night, wolves, thorn stalkers, and hungry wisps find your trail. From the third day's night, an Ember Bear may join the hunt. Keep food in your satchel and light at your back.

The world is 2400 × 1800, drawn entirely on a 1280 × 720 canvas. Every tree, animal, tool, building, weather particle, and panel is drawn locally. Sounds are synthesized with WebAudio after your first gesture. Playing requires no external assets, libraries, fonts, or network access.

## Play locally

Use Node 22.18 or newer, with native TypeScript support:

```sh
node serve.ts --port 8080
```

Open `http://127.0.0.1:8080/` and press Enter or click to start. Follow the six Warden's Contracts on the left. A good opening is to gather wood, stone, fiber, and flint; craft an axe and pickaxe; then make a campfire. Building recipes create a packed structure in your inventory. Face an open part of the camp and press F to place the selected structure. Cook stew beside the fire and save supplies for a shelter, walls, and iron-tipped traps.

## Surviving your first night

1. Gather wood, stone, and fiber during daylight.
2. Craft a Campfire and a Torch; gather flint for the torch.
3. Build Stone Walls and Spike Traps before dusk.
4. Keep the fire lit and stay within its light after dark.
5. Eat Berry Stew when hunger drops to restore hunger and health.
6. Watch the arrows at the screen edge after dark: they point at incoming threats before the threats reach your firelight.

## Threats after dark

The Glade Wolf lunges quickly, the Thorn Stalker strikes hard, the Mire Wisp drains stamina, and the rare Ember Bear joins the hunt from the third night's darkness. Light repels wisps and slows wolves, giving you room to recover and defend your camp.

Seasons: Springtide → Highsummer → Emberfall → Frostbite, each lasting 7 days.

## Controls

| Input | Action |
| --- | --- |
| WASD / arrow keys | Walk through the forest |
| Shift | Sprint while stamina remains |
| E | Gather a nearby node, hunt a nearby hare, or rest in a nearby shelter |
| Click | Gather nearby resources or attack toward the pointer |
| Space | Strike with your tool or spear; hunt nearby hares |
| Q / C | Open or close the workbench |
| 1–9, 0, -, = | Craft one of the twelve numbered recipes |
| Click a recipe | Craft that recipe |
| F | Place the selected crafted building within the camp clearing |
| B | Switch between bow and melee; the bow needs crafted arrows |
| G | Eat a stew, or berries if no stew remains |
| H | Apply a crafted herbal salve |
| T | Rekindle a crafted torch |
| P / Escape | Pause or resume |
| M | Mute or unmute |
| R | Start again after game over |

Health, hunger, stamina, all nine resource totals, weapon state, kills, crafts, day, season, score, and contract progress stay visible. Hunger at zero drains health. Attacks and sprinting require stamina. Fire restores health and stamina while you are fed. A shelter heals you and can sleep through the rest of the night. The game remembers your best days with localStorage when it is available.

## Content counts

- 9 resources: wood from pines, stone from boulders, fiber from tall grass, berries from bushes, mushrooms, flint shards, moonherbs, hide from hunted ember-hares or slain threats, and iron ore from veins that require a pickaxe.
- 12 recipes: Campfire, Wooden Shelter, Stone Wall, Torch, Wooden Axe, Stone Pickaxe, Bow, Arrows in bundles of five, Berry Stew, Herbal Salve, Wooden Spear, and Spike Trap. Each consumes its displayed materials and affects play.
- 4 threats: the fast lunging Glade Wolf, slow heavy-hitting Thorn Stalker, flying stamina-draining Mire Wisp, and rare powerful Ember Bear. Camp light slows wolves and drives wisps back. Walls obstruct grounded threats; traps injure them.
- 4 seasons, each lasting 7 days: rainy Springtide, dry Highsummer, Emberfall with drifting embers, and snowy Frostbite. The sequence repeats, with stronger threats each season.
- 6 contracts: gather 10 Wood, build a Campfire, craft a Torch, survive Night 1, cook a Berry Stew, and slay 3 threats. Each completion grants 25 score and 8 health.

A complete day/night cycle lasts four minutes. Score is completed nights × 100 + crafts + kills + contract rewards. Night warnings and arrows at the screen edge show incoming danger.

## Screenshots and packaging

`shots.json` names the four deterministic seed-7 scenes: siege, gather, camp, and dawn. Each scene uses an automatic controller to move, gather, craft, place buildings, and fight through the normal simulation. `window.__shotReady` becomes true after the resulting canvas has been painted twice. The screenshot scene then stays still for capture.

The real browser captures belong in `screenshots/`, with `1-siege.jpg` first as the cover. Package the static game and those captures with:

```sh
mkdir -p out
MAKEFUN_OUTPUT_DIR=out node main.ts
```

The entrypoint uses only Node's standard library and the supplied `vendor/makefun-game.ts`. It copies `game/` and `screenshots/` into the output directory and writes the canonical dossier with the competition caps. Without `MAKEFUN_OUTPUT_DIR`, the destination is `/output`.

Game systems live in the descriptive modules under `game/src/`: configuration, random generation, world, player, gathering, crafting, threats, input, audio, HUD, rendering, screenshot direction, and the main loop. `serve.ts` is a development server. The game and packaging source were written for this entry; the supplied infrastructure retains its MIT license.

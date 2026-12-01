import { RECIPES, RESOURCES } from './config.js';
import { craftItem, eatFood, placeSelected } from './craft.js';
import { gatherNode, huntHare } from './gather.js';
import { beginAttack } from './player.js';
import { distance } from './random.js';
import { attackThreats, nearestThreat } from './threat.js';
import { blockedByWall, isInPond } from './world.js';

const QUIET = () => {};
const STEP = 1 / 30;

// The director uses the same movement, vitals, recipes, collisions and AI as play.
// Only its controls are automatic; a shot freezes the resulting simulation frame.
export function prepareShot(game, name) {
  const { player: p, world: w, crafting } = game;
  let ticks = 0;
  const controls = { keys: new Set() };

  function face(target) {
    const dx = target.x - p.x; const dy = target.y - p.y; const length = Math.hypot(dx, dy) || 1;
    p.facingX = dx / length; p.facingY = dy / length;
  }

  function tick(keys = [], defend = true) {
    if (++ticks > 48000) throw new Error(`Shot ${name}: autopilot exceeded its route budget`);
    if (p.hunger < 65) eatFood(p, p.inventory.stew > 0 ? 'stew' : 'berry');
    if (p.health < 55) eatFood(p, 'salve');
    if (defend) {
      const enemy = nearestThreat(game.threats, p, 130);
      if (enemy && beginAttack(p)) { face(enemy); attackThreats(p, game.threats, QUIET); }
    }
    controls.keys = new Set(keys);
    game.advance(STEP, controls);
    if (game.mode === 'gameover') throw new Error(`Shot ${name}: the warden fell during the route`);
  }

  function walk(target, reach = 33) {
    let attempts = 0;
    while (distance(p, target) > reach) {
      if (++attempts > 2500) throw new Error(`Shot ${name}: obstructed route to ${Math.round(target.x)},${Math.round(target.y)}`);
      const heading = Math.atan2(target.y - p.y, target.x - p.x);
      let chosen = [];
      for (const turn of [0, .6, -.6, 1.15, -1.15, 1.7, -1.7, 2.3, -2.3]) {
        const angle = heading + turn;
        const dx = Math.cos(angle); const dy = Math.sin(angle);
        const keys = [];
        if (dx > .38) keys.push('d'); else if (dx < -.38) keys.push('a');
        if (dy > .38) keys.push('s'); else if (dy < -.38) keys.push('w');
        const vx = (keys.includes('d') ? 1 : 0) - (keys.includes('a') ? 1 : 0);
        const vy = (keys.includes('s') ? 1 : 0) - (keys.includes('w') ? 1 : 0);
        const length = Math.hypot(vx, vy) || 1;
        const look = Math.min(42, Math.max(12, distance(p, target)));
        const nx = p.x + vx / length * look; const ny = p.y + vy / length * look;
        if (!isInPond(w, nx, ny) && !blockedByWall(w, nx, ny, p.radius + 3)) { chosen = keys; break; }
      }
      tick(chosen);
    }
  }

  function stock(goals) {
    let attempts = 0;
    while (Object.entries(goals).some(([key, amount]) => p.inventory[key] < amount)) {
      if (++attempts > 200) throw new Error(`Shot ${name}: resource route did not finish`);
      const missingKinds = RESOURCES.filter((resource) => resource.key !== 'hide' && p.inventory[resource.key] < (goals[resource.key] ?? 0)).map((resource) => resource.node);
      const node = w.nodes.filter((entry) => entry.active && missingKinds.includes(entry.kind) && distance(entry, w.camp) < 850).sort((a, b) => distance(p, a) - distance(p, b))[0];
      if (!node) {
        if (p.inventory.hide < (goals.hide ?? 0)) {
          const hare = w.hares.filter((entry) => entry.alive).sort((a, b) => distance(p, a) - distance(p, b))[0];
          if (!hare) { tick(); continue; }
          walk(hare, 43);
          if (beginAttack(p)) huntHare(w, p, QUIET);
          for (let i = 0; i < 13; i += 1) tick();
          continue;
        }
        for (let i = 0; i < 90; i += 1) tick();
        continue;
      }
      walk(node, 49);
      const result = gatherNode(w, p, QUIET, node);
      if (result?.locked) throw new Error(`Shot ${name}: missing mining tool`);
      tick();
    }
  }

  function craft(key, count = 1) {
    const index = RECIPES.findIndex((recipe) => recipe.key === key);
    for (let i = 0; i < count; i += 1) {
      const result = craftItem(p, crafting, index, QUIET, w);
      if (!result.ok) throw new Error(`Shot ${name}: ${key}: ${result.message}`);
      tick();
    }
  }

  function build(key, x, y) {
    craft(key);
    walk({ x: x - 70, y }, 20);
    crafting.selected = RECIPES.findIndex((recipe) => recipe.key === key);
    const result = placeSelected(p, crafting, w, x, y, QUIET);
    if (!result.ok) throw new Error(`Shot ${name}: place ${key}: ${result.message}`);
    tick();
  }

  const camp = w.camp;
  stock({ wood: 34, stone: 18, fiber: 12, flint: 4 });
  craft('axe'); craft('pickaxe'); craft('spear'); craft('torch');
  build('campfire', camp.x, camp.y);
  stock({ wood: 90, stone: 62, fiber: 36, berry: 30, mushroom: 13, flint: 12, herb: 13, hide: 7, iron: 8 });
  build('shelter', camp.x + 168, camp.y - 85);
  build('trap', camp.x + 99, camp.y - 28);
  build('trap', camp.x - 104, camp.y - 58);
  build('wall', camp.x - 147, camp.y + 75);
  build('wall', camp.x + 113, camp.y + 126);
  build('wall', camp.x + 25, camp.y + 211);
  walk({ x: camp.x + 35, y: camp.y + 37 });
  craft('stew'); craft('salve'); craft('bow'); craft('arrows');

  if (name === 'gather') {
    // Choose a real tree with a nearby bush instead of rearranging the map.
    if (game.isNight) while (game.isNight) tick();
    const bushes = w.nodes.filter((node) => node.active && node.kind === 'berry');
    const trees = w.nodes.filter((node) => node.active && node.kind === 'pine' && distance(node, camp) < 600);
    trees.sort((a, b) => Math.min(...bushes.map((bush) => distance(a, bush))) - Math.min(...bushes.map((bush) => distance(b, bush))));
    const tree = trees[0];
    if (!tree) throw new Error('No pine left for the gathering scene');
    walk({ x: tree.x - 42, y: tree.y + 16 }, 9);
    let guard = 0;
    while (tree.active && guard++ < 12) { gatherNode(w, p, QUIET, tree); tick(); }
    face(tree); beginAttack(p);
    crafting.open = true; crafting.selected = 4;
  } else if (name === 'siege') {
    walk({ x: camp.x + 78, y: camp.y + 26 }, 15);
    let ready = false;
    for (let i = 0; i < 20000; i += 1) {
      const enemies = game.threats.enemies.filter((enemy) => !enemy.dead);
      const wolf = enemies.find((enemy) => enemy.key === 'wolf' && enemy.lunge > 0 && distance(enemy, p) < 165 && Math.abs(enemy.y - p.y) < 135);
      const stalker = enemies.find((enemy) => enemy.key === 'stalker' && distance(enemy, p) < 360);
      const wisp = enemies.find((enemy) => enemy.key === 'wisp' && distance(enemy, p) < 375);
      if (game.isNight && wolf && stalker && wisp && p.attackTimer <= 0 && p.stamina >= 9) {
        face(stalker); beginAttack(p); attackThreats(p, game.threats, QUIET); ready = true; break;
      }
      tick([], p.health < 48 || enemies.length > 6);
    }
    if (!ready) throw new Error('The siege did not converge on the camp');
    // Block the cover inside the firelight after the real night fight has begun.
    const blocking = [
      { key: 'wolf', x: camp.x - 92, y: camp.y + 64 },
      { key: 'stalker', x: camp.x + 130, y: camp.y + 74 },
      { key: 'wisp', x: camp.x + 28, y: camp.y - 86 }
    ];
    for (const mark of blocking) {
      const enemy = game.threats.enemies.find((entry) => !entry.dead && entry.key === mark.key && (mark.key !== 'wolf' || entry.lunge > 0));
      if (!enemy) throw new Error(`Missing live ${mark.key} for the siege cover`);
      enemy.x = mark.x; enemy.y = mark.y;
      if (mark.key === 'wolf') face(enemy);
    }
  } else if (name === 'dawn') {
    while (p.nightsSurvived < 1 || game.isNight) tick();
    // The dawn banner is the real clock transition and stays visible for six seconds.
    if (game.bannerTime <= 0) throw new Error('The dawn route missed the first sunrise');
  } else {
    if (game.isNight) while (game.isNight) tick();
    for (let i = 0; i < 190; i += 1) tick();
  }

  crafting.open = name === 'gather';
  game.shotName = name;
  game.shotFrames = 0;
  game.shotTicks = ticks;
  // A settled camera is part of the director's presentation, not a world-state edit.
  game.camera.x = Math.max(0, Math.min(w.width - 1280, p.x - 640));
  game.camera.y = Math.max(0, Math.min(w.height - 720, p.y - 360));
}

import { RESOURCES, TUNING } from './config.js';
import { Random, clamp, distance } from './random.js';

function addNode(world, kind, x, y, amount = 1) {
  world.nodes.push({ id: `${kind}-${world.nodes.length}`, kind, x, y, amount, active: true, respawn: 0, phase: world.rng.next() * 8 });
}

function safePoint(world, rng, minDistance = 210) {
  for (let tries = 0; tries < 80; tries += 1) {
    const point = { x: rng.range(90, world.width - 90), y: rng.range(90, world.height - 90) };
    if (distance(point, world.camp) > minDistance && !world.ponds.some((pond) => distance(point, pond) < pond.r + 70)) return point;
  }
  return { x: world.camp.x + 260, y: world.camp.y + 40 };
}

export function generateWorld(seed = 7) {
  const rng = new Random(seed);
  const world = { width: TUNING.worldWidth, height: TUNING.worldHeight, seed, rng, nodes: [], decor: [], ponds: [], structures: [], hares: [], camp: { x: 1200, y: 900 }, grassTufts: [] };
  for (let i = 0; i < 5; i += 1) {
    let pond;
    do { pond = { x: rng.range(220, 2180), y: rng.range(180, 1620), r: rng.range(70, 145) }; } while (distance(pond, world.camp) < 550);
    world.ponds.push(pond);
  }

  for (let i = 0; i < 140; i += 1) {
    const point = safePoint(world, rng, 225);
    world.decor.push({ type: rng.next() < 0.72 ? 'pine' : 'stump', x: point.x, y: point.y, scale: rng.range(.75, 1.35), hue: rng.next() });
  }
  for (let i = 0; i < 260; i += 1) {
    const point = safePoint(world, rng, 175);
    world.grassTufts.push({ x: point.x, y: point.y, phase: rng.next() * Math.PI * 2 });
  }

  const nodePlan = [
    ['pine', 32, 4, 7], ['boulder', 24, 4, 6], ['grass', 24, 4, 6], ['berry', 20, 4, 6],
    ['mushroom', 16, 2, 4], ['flint', 16, 2, 4], ['herb', 16, 2, 4], ['iron', 14, 2, 4]
  ];
  for (const [kind, count, low, high] of nodePlan) {
    for (let i = 0; i < count; i += 1) {
      const angle = (i / count) * Math.PI * 2 + rng.range(-.16, .16);
      const r = rng.range(210, i < count * .65 ? 370 : 720);
      const point = i < count * .65 ? { x: world.camp.x + Math.cos(angle) * r, y: world.camp.y + Math.sin(angle) * r * .8 } : safePoint(world, rng, 170);
      addNode(world, kind, point.x, point.y, rng.int(low, high));
    }
  }
  for (let i = 0; i < 14; i += 1) {
    const point = i < 8 ? { x: world.camp.x + rng.range(-380, 380), y: world.camp.y + rng.range(-300, 300) } : safePoint(world, rng, 180);
    world.hares.push({ x: point.x, y: point.y, homeX: point.x, homeY: point.y, phase: rng.next() * 10, alive: true, respawn: 0 });
  }
  return world;
}

export function resourceInfo(kind) { return RESOURCES.find((resource) => resource.node === kind); }

export function updateWorld(world, dt) {
  for (const node of world.nodes) {
    node.fallTime = Math.max(0, (node.fallTime ?? 0) - dt);
    if (!node.active) { node.respawn -= dt; if (node.respawn <= 0) { node.active = true; node.amount = 3 + Math.floor(world.rng.next() * 4); } }
  }
  for (const hare of world.hares) {
    if (!hare.alive) { hare.respawn -= dt; if (hare.respawn <= 0) hare.alive = true; continue; }
    hare.phase += dt * 2;
    hare.x = hare.homeX + Math.cos(hare.phase * .8) * 25;
    hare.y = hare.homeY + Math.sin(hare.phase) * 18;
  }
}

export function nearestNode(world, player, range = TUNING.gatherRange) {
  let found = null; let best = range;
  for (const node of world.nodes) {
    if (!node.active) continue;
    const d = distance(node, player);
    if (d < best) { best = d; found = node; }
  }
  return found;
}

export function isInPond(world, x, y) { return world.ponds.some((pond) => Math.hypot(x - pond.x, y - pond.y) < pond.r); }

export function blockedByWall(world, x, y, radius = 18) {
  return world.structures.some((structure) => structure.type === 'wall' && Math.hypot(x - structure.x, y - structure.y) < 30 + radius);
}

export function addStructure(world, type, x, y) {
  const structure = { type, x: clamp(x, 40, world.width - 40), y: clamp(y, 40, world.height - 40), health: type === 'wall' ? 80 : 999, pulse: 0 };
  world.structures.push(structure);
  return structure;
}

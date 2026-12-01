import { TUNING } from './config.js';
import { distance } from './random.js';
import { nearestNode } from './world.js';

export function gatherNode(world, player, sound = () => {}, target = null) {
  const node = target && target.active && distance(target, player) < TUNING.gatherRange ? target : nearestNode(world, player, TUNING.gatherRange);
  if (!node) return null;
  if (node.kind === 'iron' && !player.tools.pickaxe) return { locked: true, message: 'Need a Stone Pickaxe' };
  const yieldAmount = node.kind === 'pine' && player.tools.axe ? node.amount + 1 : node.amount;
  const resource = node.kind === 'pine' ? 'wood' : node.kind === 'boulder' ? 'stone' : node.kind === 'grass' ? 'fiber' : node.kind;
  player.inventory[resource] += yieldAmount;
  if (resource === 'wood') player.woodGathered += yieldAmount;
  player.gatherFlash = .35;
  node.active = false; node.respawn = TUNING.nodeRespawn; node.fallTime = node.kind === 'pine' ? .5 : 0;
  sound(node.kind === 'pine' ? 'chop' : 'pickup');
  return { resource, amount: yieldAmount, node };
}

export function huntHare(world, player, sound = () => {}) {
  let target = null; let best = 62;
  for (const hare of world.hares) {
    const d = distance(hare, player);
    if (hare.alive && d < best) { best = d; target = hare; }
  }
  if (!target) return null;
  target.alive = false; target.respawn = TUNING.nodeRespawn * 1.5;
  player.inventory.hide += 1; player.gatherFlash = .35; sound('pickup');
  return { resource: 'hide', amount: 1, hare: target };
}

export function updateGatherHint(world, player) {
  const node = nearestNode(world, player, TUNING.gatherRange);
  if (node) return node.kind === 'iron' && !player.tools.pickaxe ? 'PICKAXE REQUIRED' : 'E GATHER';
  return world.hares.some((hare) => hare.alive && distance(hare, player) < 62) ? 'SPACE HUNT' : '';
}

import { TUNING, resourceKeys } from './config.js';
import { clamp, distance } from './random.js';
import { blockedByWall, isInPond } from './world.js';

export function createPlayer() {
  const inventory = Object.fromEntries(resourceKeys.map((key) => [key, 0]));
  return {
    x: 1200, y: 900, radius: 16, health: TUNING.maxHealth, hunger: 86, stamina: TUNING.maxStamina,
    inventory: { ...inventory, wood: 3, fiber: 2, berry: 2 }, tools: { axe: false, pickaxe: false, bow: false, spear: false },
    ammo: 0, ranged: false, facingX: 1, facingY: 0, attackTimer: 0, attackFlash: 0, gatherFlash: 0, hurtFlash: 0, torchTime: 0,
    score: 0, kills: 0, crafts: 0, woodGathered: 0, nightsSurvived: 0, stewsCooked: 0, quests: {}
  };
}

export function resetPlayer(player) {
  const fresh = createPlayer();
  for (const key of Object.keys(fresh)) player[key] = fresh[key];
  return player;
}

export function movePlayer(player, input, world, dt) {
  let x = 0; let y = 0;
  if (input.keys.has('w') || input.keys.has('arrowup')) y -= 1;
  if (input.keys.has('s') || input.keys.has('arrowdown')) y += 1;
  if (input.keys.has('a') || input.keys.has('arrowleft')) x -= 1;
  if (input.keys.has('d') || input.keys.has('arrowright')) x += 1;
  const moving = x !== 0 || y !== 0;
  if (moving) {
    const length = Math.hypot(x, y); x /= length; y /= length;
    const sprinting = input.keys.has('shift') && player.stamina > 3;
    const speed = sprinting ? TUNING.sprintSpeed : TUNING.playerSpeed;
    if (sprinting) player.stamina = Math.max(0, player.stamina - dt * 17);
    else player.stamina = Math.min(TUNING.maxStamina, player.stamina + dt * 10);
    player.facingX = x; player.facingY = y;
    const nx = clamp(player.x + x * speed * dt, 30, world.width - 30);
    const ny = clamp(player.y + y * speed * dt, 30, world.height - 30);
    if (!isInPond(world, nx, ny) && !blockedByWall(world, nx, ny, player.radius)) { player.x = nx; player.y = ny; }
  } else player.stamina = Math.min(TUNING.maxStamina, player.stamina + dt * 15);
  return moving;
}

export function updatePlayerVitals(player, world, dt, isNight) {
  player.attackTimer = Math.max(0, player.attackTimer - dt);
  player.attackFlash = Math.max(0, player.attackFlash - dt);
  player.gatherFlash = Math.max(0, player.gatherFlash - dt);
  player.hurtFlash = Math.max(0, player.hurtFlash - dt);
  player.torchTime = Math.max(0, player.torchTime - dt);
  player.hunger = Math.max(0, player.hunger - dt * (isNight ? .22 : .16));
  if (player.hunger <= 0) player.health = Math.max(0, player.health - dt * 4.2);
  const fire = world.structures.some((structure) => structure.type === 'campfire' && distance(structure, player) < 150);
  if (fire && player.hunger > 20) {
    player.health = Math.min(TUNING.maxHealth, player.health + dt * .55);
    player.stamina = Math.min(TUNING.maxStamina, player.stamina + dt * 13);
  }
  return fire;
}

export function damagePlayer(player, amount) {
  player.health = Math.max(0, player.health - amount);
  player.hurtFlash = .26;
  player.stamina = Math.max(0, player.stamina - amount * .7);
}

export function healPlayer(player, health, hunger = 0) {
  player.health = Math.min(TUNING.maxHealth, player.health + health);
  player.hunger = Math.min(TUNING.maxHunger, player.hunger + hunger);
}

export function canAttack(player) { return player.attackTimer <= 0 && player.stamina >= 9; }

export function beginAttack(player) {
  if (!canAttack(player)) return false;
  player.attackTimer = TUNING.attackCooldown; player.attackFlash = .18; player.stamina -= 9;
  return true;
}

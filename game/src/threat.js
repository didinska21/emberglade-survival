import { THREATS, TUNING } from './config.js';
import { clamp, distance } from './random.js';
import { damagePlayer } from './player.js';
import { blockedByWall } from './world.js';

export function createThreatState() { return { enemies: [], spawnClock: 2.5, totalSpawned: 0, kills: 0, alert: 0, attackClock: 0, projectiles: [] }; }

function spawnThreat(state, world, player, day, sound) {
  const angle = world.rng.range(0, Math.PI * 2);
  const ring = world.rng.range(420, 610);
  const x = clamp(player.x + Math.cos(angle) * ring, 40, world.width - 40);
  const y = clamp(player.y + Math.sin(angle) * ring * .65, 40, world.height - 40);
  let kind = 'wolf';
  const roll = world.rng.next();
  if (day >= 3 && roll > .94) kind = 'bear';
  else if (roll > .72) kind = 'stalker';
  else if (roll > .52) kind = 'wisp';
  if (state.totalSpawned < 3) kind = ['wolf', 'stalker', 'wisp'][state.totalSpawned];
  const spec = THREATS.find((entry) => entry.key === kind);
  const harshness = 1 + Math.floor((day - 1) / 7) * .2;
  state.enemies.push({ ...spec, speed: spec.speed * harshness, damage: spec.damage * harshness, x, y, hpNow: spec.hp * harshness, attackWait: world.rng.range(.2, 1.4), phase: world.rng.next() * 7, lunge: 0, lungeWait: 1, hitFlash: 0, trapWait: 0, id: state.totalSpawned++ });
  state.alert = 2.3;
  if (kind === 'wolf' && state.totalSpawned % 2 === 1) sound('howl');
}

function inLight(world, player, enemy) {
  if (player.torchTime > 0 && distance(player, enemy) < 132) return true;
  return world.structures.some((structure) => structure.type === 'campfire' && distance(structure, enemy) < 172);
}

function hitEnemy(enemy, amount, player, state, sound) {
  enemy.hpNow -= amount; enemy.hitFlash = .16;
  if (enemy.hpNow <= 0) {
    enemy.dead = true; state.kills += 1; player.kills += 1; player.score += 1;
    player.inventory.hide += enemy.key === 'bear' ? 3 : 1;
    sound('kill');
  } else sound('hit');
}

export function attackThreats(player, state, sound = () => {}, target = null) {
  if (player.ranged && player.tools.bow && player.ammo > 0) {
    let enemy = target;
    if (!enemy || enemy.dead || distance(player, enemy) > 400) {
      enemy = state.enemies.filter((entry) => !entry.dead).sort((a, b) => distance(player, a) - distance(player, b))[0];
    }
    if (!enemy || distance(player, enemy) > 400) return false;
    player.ammo -= 1;
    state.projectiles.push({ x: player.x, y: player.y, tx: enemy.x, ty: enemy.y, target: enemy, time: .24, total: .24 });
    sound('shoot');
    return true;
  }
  if (!player.attackFlash) return false;
  let hit = false;
  const fx = player.x + player.facingX * 28; const fy = player.y + player.facingY * 28;
  for (const enemy of state.enemies) {
    if (enemy.dead) continue;
    const reach = player.tools.spear ? 112 : TUNING.attackRange;
    const dx = enemy.x - player.x; const dy = enemy.y - player.y;
    const forward = dx * player.facingX + dy * player.facingY;
    const side = Math.abs(dx * player.facingY - dy * player.facingX);
    if (distance({ x: fx, y: fy }, enemy) < reach && forward > -16 && side < (player.tools.spear ? 82 : 62)) {
      hitEnemy(enemy, player.tools.spear ? 48 : 25, player, state, sound); hit = true;
    }
  }
  return hit;
}

export function updateThreats(state, world, player, dt, isNight, day, sound = () => {}) {
  state.alert = Math.max(0, state.alert - dt);
  state.attackClock -= dt;
  if (isNight) {
    state.spawnClock -= dt;
    if (state.spawnClock <= 0) {
      spawnThreat(state, world, player, day, sound);
      state.spawnClock = Math.max(2.6, TUNING.nightSpawnEvery - Math.min(2.1, day * .12)) * world.rng.range(.72, 1.2);
    }
  } else state.spawnClock = Math.min(state.spawnClock, 3);

  for (const enemy of state.enemies) {
    if (enemy.dead) continue;
    enemy.phase += dt * 2.8; enemy.attackWait -= dt; enemy.hitFlash = Math.max(0, enemy.hitFlash - dt); enemy.lunge = Math.max(0, enemy.lunge - dt); enemy.trapWait -= dt; enemy.lungeWait -= dt;
    const lit = inLight(world, player, enemy);
    if (!isNight) {
      enemy.x += Math.cos(enemy.phase * .05) * enemy.speed * dt;
      enemy.y += Math.sin(enemy.phase * .05) * enemy.speed * dt;
      if (distance(enemy, player) > 850) enemy.dead = true;
      continue;
    }
    if (lit && enemy.key === 'wisp') {
      const away = Math.atan2(enemy.y - player.y, enemy.x - player.x);
      enemy.x += Math.cos(away) * enemy.speed * 1.55 * dt; enemy.y += Math.sin(away) * enemy.speed * 1.55 * dt;
      continue;
    }
    const dx = player.x - enemy.x; const dy = player.y - enemy.y; const d = Math.hypot(dx, dy) || 1;
    if (enemy.key === 'wolf' && d < 235 && d > 65 && enemy.lungeWait <= 0) { enemy.lunge = .55; enemy.lungeWait = 2.4; }
    const speed = enemy.speed * (enemy.key === 'wolf' && enemy.lunge > 0 ? 2.3 : lit && enemy.key === 'wolf' ? .4 : 1);
    if (d > enemy.radius + player.radius + 8) {
      const nx = clamp(enemy.x + dx / d * speed * dt, 20, world.width - 20);
      const ny = clamp(enemy.y + dy / d * speed * dt, 20, world.height - 20);
      if (enemy.key === 'wisp' || !blockedByWall(world, nx, ny, enemy.radius)) { enemy.x = nx; enemy.y = ny; }
      else {
        const wall = world.structures.find((structure) => structure.type === 'wall' && distance(structure, enemy) < enemy.radius + 55);
        if (wall && enemy.attackWait <= 0) { wall.health -= enemy.damage; wall.pulse = .2; enemy.attackWait = 1.4; }
        const tangent = Math.atan2(dy, dx) + Math.PI / 2;
        const sx = enemy.x + Math.cos(tangent) * enemy.speed * dt * .5;
        const sy = enemy.y + Math.sin(tangent) * enemy.speed * dt * .5;
        if (!blockedByWall(world, sx, sy, enemy.radius)) { enemy.x = sx; enemy.y = sy; }
      }
    } else if (enemy.attackWait <= 0 && state.attackClock <= 0) {
      if (enemy.key === 'wisp') player.stamina = Math.max(0, player.stamina - 17);
      else damagePlayer(player, enemy.damage);
      enemy.attackWait = enemy.key === 'wolf' ? 1 : enemy.key === 'bear' ? 1.6 : 1.35;
      enemy.lunge = enemy.key === 'wolf' ? .18 : 0;
      state.attackClock = .25;
      sound(enemy.key === 'wisp' ? 'drain' : 'hit');
    }
    if (enemy.key === 'wisp' && d < 145) player.stamina = Math.max(0, player.stamina - dt * 4);
    for (const structure of world.structures) {
      if (structure.type === 'trap' && distance(structure, enemy) < 38 && enemy.trapWait <= 0) {
        hitEnemy(enemy, 28, player, state, sound); enemy.trapWait = .8;
      }
    }
  }
  state.enemies = state.enemies.filter((enemy) => !enemy.dead);
  world.structures = world.structures.filter((structure) => structure.health > 0);
  for (const projectile of state.projectiles) {
    projectile.time -= dt;
    if (projectile.time <= 0 && !projectile.done) {
      projectile.done = true;
      if (projectile.target && !projectile.target.dead) hitEnemy(projectile.target, 35, player, state, sound);
    }
  }
  state.projectiles = state.projectiles.filter((projectile) => projectile.time > 0);
}

export function nearestThreat(state, player, maxDistance = Infinity) {
  return state.enemies.filter((enemy) => !enemy.dead && distance(player, enemy) < maxDistance).sort((a, b) => distance(player, a) - distance(player, b))[0] ?? null;
}

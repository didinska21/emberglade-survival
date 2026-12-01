import { QUESTS, RECIPES, SEASONS, TUNING, VIEW } from './config.js';
import { createAudio } from './audio.js';
import { createCraftState, craftItem, eatFood, placeSelected } from './craft.js';
import { gatherNode, huntHare } from './gather.js';
import { createInput, consume, finishInputFrame } from './input.js';
import { craftRowAt, UI } from './hud.js';
import { clamp, distance } from './random.js';
import { Renderer } from './render.js';
import { createPlayer, beginAttack, movePlayer, updatePlayerVitals } from './player.js';
import { prepareShot } from './shots.js';
import { attackThreats, createThreatState, nearestThreat, updateThreats } from './threat.js';
import { generateWorld, updateWorld } from './world.js';

const canvas = document.querySelector('#game');
const renderer = new Renderer(canvas);
const input = createInput(canvas);
const audio = createAudio();
const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const shotSeed = params.get('seed') ?? '7';

function readBest() {
  try { return Math.max(0, Number(localStorage.getItem('emberglade-best-days')) || 0); } catch { return 0; }
}

function makeGame(seed, shot = false) {
  const player = createPlayer(); const world = generateWorld(seed);
  player.x = world.camp.x - 20; player.y = world.camp.y + 16;
  const game = {
    mode: shot ? 'play' : 'title', player, world, crafting: createCraftState(), threats: createThreatState(), audio,
    camera: { x: player.x - 640, y: player.y - 360 }, seed, day: 1, phase: .12, seasonIndex: 0, isNight: false,
    time: 0, elapsed: 0, scoreBonus: 0, toast: '', toastTime: 0, bannerTime: 0, bestDays: readBest(),
    nightStarted: false, dawnShown: false, titleTime: 0, shotName: '', shotFrames: 0,
    score() { return player.nightsSurvived * 100 + player.crafts + player.kills + game.scoreBonus; },
    advance(dt, controls) { advanceWorld(game, dt, controls ?? { keys: new Set() }, shot ? SILENT : audio.sound); }
  };
  if (shot) prepareShot(game, shotName);
  return game;
}

const SILENT = () => {};
let game = makeGame(shotSeed, !!shotName);

function setToast(message, seconds = 1.7) {
  game.toast = message; game.toastTime = seconds;
}

function maybeCompleteQuests(state = game, sound = audio.sound) {
  const p = state.player;
  const progress = {
    wood: p.woodGathered >= 10,
    campfire: state.world.structures.some((structure) => structure.type === 'campfire'),
    torch: p.inventory.torch > 0,
    night: p.nightsSurvived >= 1,
    stew: p.stewsCooked >= 1,
    kills: p.kills >= 3
  };
  for (const quest of QUESTS) {
    if (!progress[quest.key] || p.quests[quest.key]) continue;
    p.quests[quest.key] = true; state.scoreBonus += 25; p.health = Math.min(TUNING.maxHealth, p.health + 8);
    state.toast = `CONTRACT COMPLETE · ${quest.label}   +25 SCORE · +8 HEALTH`; state.toastTime = 3.2; sound('craft');
  }
}

function restart(mode = 'play') {
  game = makeGame(game.seed, false); game.mode = mode; game.phase = .12;
  if (mode === 'play') audio.wake();
}

function beginPlay() { restart('play'); audio.wake(); }

function togglePause() {
  if (game.mode === 'play') game.mode = 'pause';
  else if (game.mode === 'pause') game.mode = 'play';
}

function updateClock(dt, state = game, sound = audio.sound) {
  const wasNight = state.isNight;
  state.elapsed += dt;
  const absolute = .12 + state.elapsed / TUNING.dayLength;
  state.day = Math.floor(absolute) + 1;
  state.phase = absolute - Math.floor(absolute);
  state.seasonIndex = Math.floor((state.day - 1) / 7) % SEASONS.length;
  state.isNight = state.phase >= TUNING.nightAt;
  if (!wasNight && state.isNight) {
    sound('howl'); state.threats.alert = 2.8; state.nightStarted = true;
    state.toast = 'NIGHT THREAT · Keep to the light'; state.toastTime = 2.7;
  }
  if (wasNight && !state.isNight && state.nightStarted) {
    state.player.nightsSurvived += 1; state.nightStarted = false;
    state.bannerTime = 6; state.player.health = Math.min(TUNING.maxHealth, state.player.health + 10);
    state.player.stamina = TUNING.maxStamina; state.player.hunger = Math.max(0, state.player.hunger - 3);
    state.threats.enemies.length = 0;
    if (state.player.nightsSurvived === 1) { state.toast = 'DAWN · YOU SURVIVED NIGHT 1'; state.toastTime = 4; }
    if (state.player.nightsSurvived > state.bestDays) {
      state.bestDays = state.player.nightsSurvived;
      if (!shotName) { try { localStorage.setItem('emberglade-best-days', String(state.bestDays)); } catch { /* storage can be unavailable */ } }
    }
  }
}

function nearestHare() {
  return game.world.hares.filter((hare) => hare.alive && distance(hare, game.player) < 62).sort((a, b) => distance(a, game.player) - distance(b, game.player))[0];
}

function nearestShelter() {
  return game.world.structures.filter((structure) => structure.type === 'shelter' && distance(structure, game.player) < 100).sort((a, b) => distance(a, game.player) - distance(b, game.player))[0];
}

function gatherAction(target = null) {
  const result = gatherNode(game.world, game.player, audio.sound, target);
  if (result?.locked) { setToast(result.message); return true; }
  if (result) { setToast(`+${result.amount} ${result.resource.toUpperCase()}`, .9); maybeCompleteQuests(); return true; }
  const hare = huntHare(game.world, game.player, audio.sound);
  if (hare) { setToast('+1 HIDE', .9); maybeCompleteQuests(); return true; }
  const shelter = nearestShelter();
  if (shelter) {
    if (game.isNight) {
      game.elapsed += (1 - game.phase) * TUNING.dayLength + .2; updateClock(0);
      game.player.health = Math.min(TUNING.maxHealth, game.player.health + 32); game.bannerTime = 4.5;
      setToast('SHELTER REST · THE NIGHT HAS PASSED', 3);
    } else { game.player.health = Math.min(TUNING.maxHealth, game.player.health + 20); game.player.stamina = TUNING.maxStamina; setToast('A QUIET REST IN THE SHELTER'); }
    return true;
  }
  setToast('No gatherable nearby');
  return false;
}

function useRecipe(index) {
  if (index < 0 || index >= RECIPES.length) return;
  const recipe = RECIPES[index]; game.crafting.selected = index;
  const result = craftItem(game.player, game.crafting, index, audio.sound, game.world);
  setToast(result.ok ? `${recipe.label} crafted · ${recipe.desc}` : result.message, result.ok ? 2.2 : 1.6);
  if (result.ok && recipe.key === 'torch') setToast('TORCH LIT · Wisps fear the flame', 2.4);
  maybeCompleteQuests();
}

function startAttack(pointerWorld = null) {
  const p = game.player;
  if (pointerWorld) {
    const dx = pointerWorld.x - p.x; const dy = pointerWorld.y - p.y; const length = Math.hypot(dx, dy) || 1;
    p.facingX = dx / length; p.facingY = dy / length;
  }
  if (!beginAttack(p)) { setToast('Rest a moment · stamina is low', .9); return; }
  const wasRanged = p.ranged && p.tools.bow;
  const target = pointerWorld ? nearestThreat(game.threats, pointerWorld, 450) : nearestThreat(game.threats, p, 420);
  const hit = attackThreats(p, game.threats, audio.sound, target);
  if (!hit && !wasRanged && huntHare(game.world, p, audio.sound)) setToast('+1 HIDE', .9);
  if (wasRanged && !hit) setToast(p.ammo ? 'Arrow loosed into the dark' : 'Craft arrows at the workbench', 1);
  maybeCompleteQuests();
}

function worldPoint(mouse) { return { x: mouse.x + game.camera.x, y: mouse.y + game.camera.y }; }

function handleMouse() {
  const mouse = input.mouse;
  if (mouse.clicked && game.crafting.open) {
    const row = craftRowAt(mouse.x, mouse.y);
    if (row >= 0) useRecipe(row);
    else if (mouse.x < UI.craft.x || mouse.x > UI.craft.x + UI.craft.w) game.crafting.open = false;
  } else if (mouse.clicked) {
    const point = worldPoint(mouse);
    const node = game.world.nodes.find((entry) => entry.active && Math.hypot(entry.x - point.x, entry.y - point.y) < 62 && distance(entry, game.player) < TUNING.gatherRange + 32);
    const hare = nearestHare();
    if (node || (hare && Math.hypot(hare.x - point.x, hare.y - point.y) < 48)) gatherAction(node);
    else startAttack(point);
  }
  if (mouse.rightClicked) { const point = worldPoint(mouse); game.player.facingX = Math.sign(point.x - game.player.x) || game.player.facingX; game.player.facingY = Math.sign(point.y - game.player.y); gatherAction(); }
}

function handleKeys() {
  if (consume(input, 'm')) { audio.toggleMute(); setToast(audio.isMuted() ? 'SOUND MUTED' : 'SOUND RESTORED', .9); }
  if (consume(input, 'p') || consume(input, 'escape')) { if (game.mode === 'play' || game.mode === 'pause') togglePause(); }
  if (game.mode === 'title') {
    if (consume(input, 'enter') || input.mouse.clicked) beginPlay();
    return;
  }
  if (game.mode === 'gameover') { if (consume(input, 'r') || input.mouse.clicked) restart('play'); return; }
  if (game.mode === 'pause') return;
  if (game.mode !== 'play') return;
  if (consume(input, 'q') || consume(input, 'c')) game.crafting.open = !game.crafting.open;
  if (consume(input, 'e')) gatherAction();
  if (consume(input, 'f')) {
    const result = placeSelected(game.player, game.crafting, game.world, game.player.x + game.player.facingX * 68, game.player.y + game.player.facingY * 68, audio.sound);
    setToast(result.ok ? `${RECIPES[game.crafting.selected].label} placed` : result.message, 1.5); maybeCompleteQuests();
  }
  if (consume(input, ' ')) startAttack();
  if (consume(input, 'g')) {
    const food = game.player.inventory.stew > 0 ? 'stew' : 'berry';
    if (eatFood(game.player, food)) setToast(`${food.toUpperCase()} · hunger and health restored`); else setToast('No food in the satchel');
  }
  if (consume(input, 'h')) { if (eatFood(game.player, 'salve')) setToast('HERBAL SALVE · +30 HEALTH'); else setToast('Craft a Herbal Salve first'); }
  if (consume(input, 'b')) { game.player.ranged = !game.player.ranged; setToast(game.player.ranged ? `BOW READY · ${game.player.ammo} arrows` : 'MELEE READY'); }
  if (consume(input, 't')) { if (game.player.inventory.torch > 0) { game.player.torchTime = 210; setToast('TORCH REKINDLED · Wisps recoil'); } else setToast('Craft a Torch at the workbench'); }
  const numberKeys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '='];
  numberKeys.forEach((key, index) => { if (consume(input, key)) { if (!game.crafting.open) game.crafting.open = true; useRecipe(index); } });
}

function advanceWorld(state, dt, controls, sound) {
  updateClock(dt, state, sound); state.time += dt;
  state.toastTime = Math.max(0, state.toastTime - dt); state.bannerTime = Math.max(0, state.bannerTime - dt);
  state.crafting.messageTime = Math.max(0, state.crafting.messageTime - dt);
  updateWorld(state.world, dt);
  state.player.moving = movePlayer(state.player, controls, state.world, dt);
  updatePlayerVitals(state.player, state.world, dt, state.isNight);
  updateThreats(state.threats, state.world, state.player, dt, state.isNight, state.day, sound);
  maybeCompleteQuests(state, sound);
  const targetX = clamp(state.player.x - VIEW.width / 2, 0, state.world.width - VIEW.width);
  const targetY = clamp(state.player.y - VIEW.height / 2, 0, state.world.height - VIEW.height);
  state.camera.x += (targetX - state.camera.x) * Math.min(1, dt * 8);
  state.camera.y += (targetY - state.camera.y) * Math.min(1, dt * 8);
  if (state.player.health <= 0) state.mode = 'gameover';
}

function simulate(dt) {
  const wasPlaying = game.mode === 'play';
  handleKeys();
  if (wasPlaying && game.mode === 'play') handleMouse();
  if (game.mode === 'play') {
    game.advance(dt, input);
    const fireNear = game.world.structures.some((structure) => structure.type === 'campfire' && distance(structure, game.player) < 210);
    audio.setFire(fireNear && !audio.isMuted());
  } else audio.setFire(false);
  finishInputFrame(input);
}

let lastTime = performance.now();
let frame = 0;
function loop(now) {
  const dt = Math.min(.05, Math.max(0, (now - lastTime) / 1000)); lastTime = now;
  if (!shotName) { simulate(dt); if (game.mode === 'title') { game.time += dt; game.titleTime += dt; } }
  renderer.paint(game);
  if (shotName && ++frame >= 2) window.__shotReady = true;
  requestAnimationFrame(loop);
}

window.__shotReady = false;
window.__emberglade = { get game() { return game; }, renderer };
requestAnimationFrame(loop);

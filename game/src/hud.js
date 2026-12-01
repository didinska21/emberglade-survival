import { PALETTE as P, QUESTS, RECIPES, RESOURCES, SEASONS, TUNING, VIEW } from './config.js';
import { canCraft, costText } from './craft.js';

export const UI = {
  status: { x: 22, y: 108, w: 230, h: 171 },
  contracts: { x: 22, y: 293, w: 230, h: 246 },
  craft: { x: 894, y: 108, w: 364, h: 495 },
  inventory: { x: 22, y: 620, w: 1236, h: 77 }
};

export function text(ctx, value, x, y, size = 14, color = P.cream, align = 'left', family = 'sans-serif', bold = false) {
  ctx.font = `${bold ? '600 ' : ''}${size}px ${family}`;
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
  ctx.fillText(String(value), x, y);
}

export function panel(ctx, x, y, w, h, opacity = .96) {
  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.fillStyle = '#100f0ce8'; ctx.fillRect(x + 4, y + 5, w, h);
  const fill = ctx.createLinearGradient(x, y, x + w, y + h);
  fill.addColorStop(0, '#30231b'); fill.addColorStop(.48, '#201b16'); fill.addColorStop(1, '#181b17');
  ctx.fillStyle = fill; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#735335'; ctx.lineWidth = 1; ctx.strokeRect(x + .5, y + .5, w - 1, h - 1);
  ctx.strokeStyle = '#413627'; ctx.strokeRect(x + 5.5, y + 5.5, w - 11, h - 11);
  ctx.strokeStyle = '#a87d45';
  for (const [cx, cy, dx, dy] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]) {
    ctx.beginPath(); ctx.moveTo(cx + dx * 18, cy + dy * 2); ctx.lineTo(cx + dx * 2, cy + dy * 2); ctx.lineTo(cx + dx * 2, cy + dy * 18); ctx.stroke();
    ctx.fillStyle = P.amber; ctx.fillRect(cx + dx * 7 - 1, cy + dy * 7 - 1, 2, 2);
  }
  ctx.restore();
}

function rule(ctx, x, y, width, color = '#5c4c32') {
  ctx.strokeStyle = color; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + width, y); ctx.stroke();
}

export function leaf(ctx, x, y, size = 9, color = P.amber, rotation = -.5) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rotation); ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(0, size); ctx.quadraticCurveTo(-size, 0, 0, -size); ctx.quadraticCurveTo(size, 0, 0, size); ctx.fill();
  ctx.strokeStyle = '#383e24'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, size); ctx.lineTo(0, -size * .65); ctx.stroke(); ctx.restore();
}

export function drawResourceIcon(ctx, key, x, y, size = 10) {
  ctx.save(); ctx.translate(x, y); ctx.scale(size / 10, size / 10); ctx.lineWidth = 1.5;
  const spec = RESOURCES.find((resource) => resource.key === key); ctx.fillStyle = spec?.color ?? P.amber; ctx.strokeStyle = '#26302b';
  if (key === 'wood') {
    ctx.rotate(-.5); ctx.fillRect(-10, -5, 20, 10); ctx.fillStyle = '#d1a069'; ctx.beginPath(); ctx.ellipse(9, 0, 3.5, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#533c28'; ctx.beginPath(); ctx.moveTo(-8, -2); ctx.lineTo(5, -2); ctx.moveTo(-8, 2); ctx.lineTo(5, 2); ctx.stroke();
  } else if (key === 'stone' || key === 'flint' || key === 'iron') {
    ctx.beginPath(); ctx.moveTo(-10, 5); ctx.lineTo(-7, -5); ctx.lineTo(1, -10); ctx.lineTo(9, -3); ctx.lineTo(10, 5); ctx.lineTo(2, 9); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#dde2c881'; ctx.beginPath(); ctx.moveTo(-7, -5); ctx.lineTo(1, -1); ctx.lineTo(9, -3); ctx.moveTo(1, -1); ctx.lineTo(2, 9); ctx.stroke();
    if (key === 'iron') { ctx.strokeStyle = '#f2a074'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-4, 5); ctx.lineTo(3, -6); ctx.stroke(); }
  } else if (key === 'fiber' || key === 'herb') {
    leaf(ctx, -3, 0, 9, spec.color, -.7); leaf(ctx, 4, 1, 8, key === 'herb' ? '#b7ecc5' : '#829b45', .5);
  } else if (key === 'berry') {
    leaf(ctx, 2, -7, 5, '#8eb27a'); ctx.fillStyle = spec.color;
    for (const [bx, by] of [[-5, -1], [4, -1], [0, 6]]) { ctx.beginPath(); ctx.arc(bx, by, 5, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#e5949f'; ctx.fillRect(bx - 1, by - 3, 2, 2); ctx.fillStyle = spec.color; }
  } else if (key === 'mushroom') {
    ctx.fillStyle = '#ead9a9'; ctx.fillRect(-3, 0, 6, 9); ctx.fillStyle = spec.color; ctx.beginPath(); ctx.ellipse(0, -1, 11, 8, 0, Math.PI, Math.PI * 2); ctx.lineTo(11, 1); ctx.lineTo(-11, 1); ctx.closePath(); ctx.fill();
    ctx.fillStyle = P.cream; ctx.fillRect(-6, -5, 3, 2); ctx.fillRect(2, -6, 3, 2);
  } else if (key === 'hide') {
    ctx.beginPath(); ctx.moveTo(-8, -9); ctx.lineTo(0, -6); ctx.lineTo(8, -9); ctx.lineTo(6, -1); ctx.lineTo(10, 7); ctx.lineTo(2, 5); ctx.lineTo(0, 10); ctx.lineTo(-3, 5); ctx.lineTo(-10, 7); ctx.lineTo(-6, -1); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

function emblem(ctx, x, y, radius = 23) {
  ctx.save(); ctx.translate(x, y);
  ctx.strokeStyle = '#aa7b42'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(0, 0, radius, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#e9bd68'; ctx.beginPath(); ctx.moveTo(0, -radius + 7); ctx.lineTo(13, 9); ctx.lineTo(5, 7); ctx.lineTo(12, 16); ctx.lineTo(-12, 16); ctx.lineTo(-5, 7); ctx.lineTo(-13, 9); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#342218'; ctx.fillRect(-2, 7, 4, 12);
  ctx.fillStyle = '#ff773c'; ctx.beginPath(); ctx.moveTo(0, -22); ctx.quadraticCurveTo(13, -10, 0, -4); ctx.quadraticCurveTo(-9, -12, 0, -22); ctx.fill();
  ctx.restore();
}

function bar(ctx, label, value, x, y, width, color, symbol) {
  text(ctx, label, x + 24, y, 12, '#c2b89e', 'left', 'sans-serif', true);
  text(ctx, `${Math.ceil(value)} / 100`, x + width, y, 12, P.cream, 'right');
  text(ctx, symbol, x + 7, y + 13, 19, color, 'center');
  ctx.fillStyle = '#0c1110'; ctx.fillRect(x + 24, y + 8, width - 24, 10);
  const fill = ctx.createLinearGradient(x, y, x + width, y); fill.addColorStop(0, color); fill.addColorStop(1, color === '#bc5850' ? '#e89468' : '#d7c77f');
  ctx.fillStyle = fill; ctx.fillRect(x + 25, y + 9, Math.max(0, width - 26) * Math.max(0, value) / 100, 8);
  ctx.strokeStyle = '#554631'; ctx.strokeRect(x + 24.5, y + 8.5, width - 24, 10);
}

function drawStatus(ctx, game) {
  const { player } = game; const { x, y, w, h } = UI.status;
  panel(ctx, x, y, w, h); leaf(ctx, x + 20, y + 22, 7, '#c3aa67');
  text(ctx, 'WREN · LONE WARDEN', x + 35, y + 27, 13, P.amber, 'left', 'sans-serif', true);
  rule(ctx, x + 16, y + 38, w - 32);
  bar(ctx, 'HEALTH', player.health, x + 14, y + 57, w - 30, '#bc5850', '♥');
  bar(ctx, 'HUNGER', player.hunger, x + 14, y + 94, w - 30, '#c4964c', '◕');
  bar(ctx, 'STAMINA', player.stamina, x + 14, y + 131, w - 30, '#63996d', 'ϟ');
}

export function questProgress(game, key) {
  const p = game.player;
  if (key === 'wood') return p.woodGathered;
  if (key === 'campfire') return game.world.structures.filter((structure) => structure.type === 'campfire').length;
  if (key === 'torch') return p.inventory.torch ?? 0;
  if (key === 'night') return p.nightsSurvived;
  if (key === 'stew') return p.stewsCooked;
  if (key === 'kills') return p.kills;
  return 0;
}

export function drawQuests(ctx, game) {
  const { x, y, w, h } = UI.contracts;
  panel(ctx, x, y, w, h);
  text(ctx, "WARDEN’S CONTRACTS", x + 16, y + 27, 13, P.amber, 'left', 'sans-serif', true);
  const complete = QUESTS.filter((quest) => game.player.quests[quest.key]).length;
  text(ctx, `${complete}/6`, x + w - 16, y + 27, 13, P.cream, 'right');
  rule(ctx, x + 16, y + 39, w - 32);
  QUESTS.forEach((quest, index) => {
    const yy = y + 62 + index * 29; const done = !!game.player.quests[quest.key]; const progress = Math.min(quest.target, questProgress(game, quest.key));
    ctx.strokeStyle = done ? '#92af72' : '#6a5a3f'; ctx.fillStyle = done ? '#3d5337' : '#161b15'; ctx.fillRect(x + 17, yy - 10, 12, 12); ctx.strokeRect(x + 17.5, yy - 9.5, 12, 12);
    if (done) { ctx.strokeStyle = '#c9daa2'; ctx.lineWidth = 1.7; ctx.beginPath(); ctx.moveTo(x + 19, yy - 3); ctx.lineTo(x + 22, yy); ctx.lineTo(x + 27, yy - 7); ctx.stroke(); }
    text(ctx, quest.label, x + 38, yy, 12, done ? '#c1cba5' : '#d1c5a5');
    if (!done) text(ctx, `${progress}/${quest.target}`, x + w - 15, yy, 11, '#b9a170', 'right');
  });
  text(ctx, '+25 score & a small heal each', x + 17, y + h - 14, 11, '#9d977e');
}

export function craftRowAt(x, y) {
  const box = UI.craft;
  if (x < box.x + 10 || x > box.x + box.w - 10 || y < box.y + 52 || y > box.y + 52 + 12 * 34) return -1;
  return Math.floor((y - box.y - 52) / 34);
}

export function drawCraftMenu(ctx, game) {
  const { x, y, w, h } = UI.craft;
  panel(ctx, x, y, w, h);
  text(ctx, 'THE WARDEN’S WORKBENCH', x + 18, y + 26, 15, P.amber, 'left', 'Georgia', true);
  text(ctx, '12 RECIPES', x + w - 17, y + 45, 10, '#aa9e7c', 'right');
  text(ctx, 'KEY / ITEM & MATERIALS', x + 17, y + 45, 10, '#aa9e7c');
  RECIPES.forEach((recipe, index) => {
    const yy = y + 52 + index * 34; const selected = index === game.crafting.selected; const available = canCraft(game.player, recipe);
    if (selected) { ctx.fillStyle = '#77512a66'; ctx.fillRect(x + 10, yy, w - 20, 33); ctx.fillStyle = '#deaa5a'; ctx.fillRect(x + 10, yy, 3, 33); }
    else if (index % 2 === 0) { ctx.fillStyle = '#090e0d38'; ctx.fillRect(x + 10, yy, w - 20, 33); }
    ctx.fillStyle = available ? '#4e4b2d' : '#28271f'; ctx.fillRect(x + 18, yy + 7, 22, 21); ctx.strokeStyle = '#79613d'; ctx.strokeRect(x + 18.5, yy + 7.5, 22, 21);
    const key = index < 9 ? String(index + 1) : ['0', '−', '='][index - 9];
    text(ctx, key, x + 29, yy + 23, 12, available ? P.cream : '#aa9e7c', 'center', 'monospace', true);
    text(ctx, recipe.label, x + 51, yy + 13, 12, available ? '#f0d7a2' : '#c4b498', 'left', 'sans-serif', true);
    text(ctx, costText(recipe), x + 51, yy + 27, 10.5, '#a99d7e');
    if (game.player.tools[recipe.key]) text(ctx, '✓', x + w - 24, yy + 21, 14, '#98bd78', 'right');
    else if (recipe.group === 'BUILD') text(ctx, 'F', x + w - 24, yy + 21, 12, '#a99063', 'right');
  });
  rule(ctx, x + 16, y + h - 29, w - 32);
  text(ctx, 'Click / number to craft · F place · Q close', x + 18, y + h - 12, 11, '#c7b584');
}

function drawInventory(ctx, game) {
  const { x, y, w, h } = UI.inventory;
  panel(ctx, x, y, w, h);
  text(ctx, 'SATCHEL', x + 17, y + 19, 10, '#a99c77', 'left', 'sans-serif', true);
  text(ctx, '9 RESOURCES', x + 17, y + 36, 10, '#d6bc7e');
  leaf(ctx, x + 43, y + 55, 7, '#86784e');
  const start = x + 106; const cell = 122;
  RESOURCES.forEach((resource, index) => {
    const xx = start + cell * index;
    rule(ctx, xx - 9, y + 13, 1, '#6d5537');
    ctx.fillStyle = '#12191499'; ctx.fillRect(xx - 2, y + 13, 111, 51);
    drawResourceIcon(ctx, resource.key, xx + 16, y + 39, 11);
    text(ctx, resource.label, xx + 35, y + 31, 10.5, '#bbaf8f');
    text(ctx, game.player.inventory[resource.key], xx + 35, y + 53, 21, P.cream, 'left', 'Georgia', true);
  });
}

function drawDial(ctx, game) {
  const { phase, day, isNight } = game;
  const x = 660; const y = 52; const radius = 24;
  ctx.strokeStyle = '#83653c'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#edbb6480'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, radius - 4, -Math.PI / 2, phase * Math.PI * 2 - Math.PI / 2); ctx.stroke();
  ctx.fillStyle = isNight ? '#c6d9cd' : '#f1bf65'; ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.fill();
  if (isNight) { ctx.fillStyle = '#24231b'; ctx.beginPath(); ctx.arc(x + 5, y - 4, 8, 0, Math.PI * 2); ctx.fill(); }
  else { ctx.strokeStyle = '#d7a150'; for (let i = 0; i < 8; i += 1) { const a = i * Math.PI / 4; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * 13, y + Math.sin(a) * 13); ctx.lineTo(x + Math.cos(a) * 16, y + Math.sin(a) * 16); ctx.stroke(); } }
  text(ctx, `DAY ${String(day).padStart(2, '0')}`, x + 43, 46, 22, P.cream, 'left', 'Georgia', true);
  const period = isNight ? 'THE HUNT IS ON' : phase < .12 ? 'FIRST LIGHT' : phase > .53 ? 'DUSK APPROACHES' : 'GATHER & PREPARE';
  text(ctx, period, x + 44, 66, 10, isNight ? '#e18a65' : '#b4bc87');
}

function drawTop(ctx, game) {
  panel(ctx, 22, 18, 1236, 71);
  emblem(ctx, 59, 53, 24);
  text(ctx, 'EMBERGLADE', 98, 53, 31, P.amber, 'left', 'Georgia', true);
  text(ctx, 'KEEP THE FIRE. HOLD THE NIGHT.', 100, 72, 10, '#b9a574');
  rule(ctx, 376, 35, 1); leaf(ctx, 413, 51, 10, SEASONS[game.seasonIndex].accent);
  text(ctx, SEASONS[game.seasonIndex].name.toUpperCase(), 434, 48, 14, '#dcc997', 'left', 'Georgia', true);
  text(ctx, `SEASON ${Math.floor((game.day - 1) / 7) + 1} · DAY ${(game.day - 1) % 7 + 1} OF 7`, 434, 68, 10, '#aa9d79');
  drawDial(ctx, game);
  text(ctx, String(game.score()).padStart(4, '0'), 996, 52, 28, P.amber, 'right', 'Georgia', true);
  text(ctx, 'WARDEN SCORE', 996, 71, 10, '#aa9d79', 'right');
  text(ctx, `P PAUSE  ·  M ${game.audio.isMuted() ? 'UNMUTE' : 'SOUND'}`, 1239, 45, 11, '#c4b48d', 'right');
  text(ctx, '9 resources · 12 crafts · 4 threats', 1239, 67, 10, '#a29677', 'right');
}

function drawRight(ctx, game) {
  const enemies = game.threats.enemies.filter((enemy) => !enemy.dead).length;
  if (game.isNight) {
    panel(ctx, 1024, 108, 234, 73);
    text(ctx, 'NIGHT THREAT', 1041, 135, 16, '#ef9670', 'left', 'Georgia', true);
    text(ctx, `${enemies} hunting · stay near the fire`, 1041, 159, 12, '#ccbaa2');
    ctx.fillStyle = '#e96e4d'; ctx.beginPath(); ctx.arc(1237, 130, 4, 0, Math.PI * 2); ctx.fill();
  } else {
    panel(ctx, 1024, 108, 234, 73);
    text(ctx, 'THE GLADE PROVIDES', 1041, 135, 14, '#c5c996', 'left', 'Georgia', true);
    text(ctx, 'Forage. Craft. Be ready for dusk.', 1041, 159, 12, '#bdb391');
  }
  panel(ctx, 1040, 461, 218, 142);
  text(ctx, 'FIELD NOTES', 1057, 487, 12, P.amber, 'left', 'sans-serif', true);
  rule(ctx, 1057, 497, 184);
  text(ctx, 'E  gather / rest in shelter', 1057, 518, 11, '#d3c6a5');
  text(ctx, 'Q  craft    F  place    B  bow', 1057, 538, 11, '#d3c6a5');
  text(ctx, 'G  eat    H  salve    T  torch', 1057, 558, 11, '#d3c6a5');
  text(ctx, 'SPACE  strike    SHIFT  sprint', 1057, 580, 11, '#d3c6a5');
}

export function drawDawnBanner(ctx, game) {
  const x = 327; const y = 128; const w = 624;
  panel(ctx, x, y, w, 120, .97);
  leaf(ctx, x + 32, y + 34, 11, '#bfc88e'); leaf(ctx, x + w - 32, y + 34, 11, '#bfc88e', .5);
  text(ctx, 'DAWN — YOU SURVIVED NIGHT 1', x + w / 2, y + 38, 24, '#f4d296', 'center', 'Georgia', true);
  text(ctx, 'The embers held. Another morning belongs to you.', x + w / 2, y + 65, 14, '#c8c69f', 'center');
  text(ctx, `DAYS  ${game.player.nightsSurvived}     KILLS  ${game.player.kills}     CRAFTS  ${game.player.crafts}     SCORE  ${game.score()}`, x + w / 2, y + 96, 13, P.amber, 'center', 'monospace', true);
}

export function drawHUD(ctx, game) {
  drawTop(ctx, game); drawStatus(ctx, game); drawQuests(ctx, game); drawInventory(ctx, game);
  if (game.crafting.open) drawCraftMenu(ctx, game); else drawRight(ctx, game);
  panel(ctx, 22, 553, 230, 50);
  const weapon = game.player.ranged && game.player.tools.bow ? `BOW · ${game.player.ammo} ARROWS` : game.player.tools.spear ? 'WOODEN SPEAR' : 'WARDEN’S HAND TOOL';
  text(ctx, weapon, 38, 575, 12, '#dfcba0', 'left', 'sans-serif', true);
  text(ctx, `Kills ${game.player.kills}   Crafts ${game.player.crafts}   Torch ${Math.ceil(game.player.torchTime)}s`, 38, 592, 10, '#b7a785');
  if (game.toastTime > 0) {
    const width = Math.min(650, 50 + game.toast.length * 7.3);
    panel(ctx, 640 - width / 2, 566, width, 34, .95);
    text(ctx, game.toast, 640, 588, 13, P.amber, 'center');
  }
  if (game.bannerTime > 0 && !game.crafting.open) drawDawnBanner(ctx, game);
}

export function drawTitle(ctx, game) {
  ctx.fillStyle = '#07120bd9'; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, 224, 67, 832, 585);
  emblem(ctx, 640, 129, 36);
  text(ctx, 'E M B E R G L A D E', 640, 219, 55, P.amber, 'center', 'Georgia', true);
  text(ctx, 'A WARDEN. A FIRE. A FOREST THAT REMEMBERS.', 640, 250, 13, '#d0bc89', 'center');
  rule(ctx, 328, 272, 624);
  text(ctx, '9 resources · 12 crafts · 4 night threats', 640, 307, 19, '#efdbb2', 'center', 'Georgia');
  text(ctx, '7-day seasons · 6 quests', 640, 338, 19, '#efdbb2', 'center', 'Georgia');
  text(ctx, 'Gather by daylight. Build a haven. Keep the glade’s hunger at bay.', 640, 377, 15, '#c6c6a9', 'center');
  text(ctx, 'WASD / arrows  move      SHIFT  sprint      E / click  gather', 640, 417, 14, '#c8bc9c', 'center', 'monospace');
  text(ctx, 'Q / C  craft · 1–9, 0, −, =  recipes · F  place · SPACE  attack', 640, 445, 13, '#c8bc9c', 'center', 'monospace');
  text(ctx, 'G eat · H heal · B bow · T relight torch · P pause · M mute', 640, 473, 13, '#c8bc9c', 'center', 'monospace');
  panel(ctx, 452, 501, 376, 55);
  text(ctx, 'ENTER / CLICK TO KEEP THE FIRE', 640, 537, 19, '#f4d291', 'center', 'Georgia', true);
  text(ctx, `Best days survived: ${game.bestDays}   ·   Each completed contract grants +25 score`, 640, 589, 13, '#b5aa84', 'center');
  text(ctx, 'An original canvas survival game · Everything grows here, offline.', 640, 619, 12, '#958e70', 'center');
}

export function drawPause(ctx) {
  ctx.fillStyle = '#08110fc7'; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, 434, 250, 412, 192);
  text(ctx, 'THE GLADE WAITS', 640, 308, 30, P.amber, 'center', 'Georgia', true);
  text(ctx, 'Paused', 640, 347, 17, '#dfd2ad', 'center');
  text(ctx, 'P / ESC to return to the fire', 640, 395, 14, '#c7b181', 'center');
}

export function drawGameOver(ctx, game) {
  ctx.fillStyle = '#180b0cc4'; ctx.fillRect(270, 102, 740, 502);
  panel(ctx, 328, 198, 624, 337);
  text(ctx, 'THE LAST EMBER', 640, 257, 39, '#f0bd7d', 'center', 'Georgia', true);
  text(ctx, 'The glade is quiet. Your fire is remembered.', 640, 294, 16, '#cdbb9a', 'center');
  text(ctx, `WARDEN SCORE  ${game.score()}`, 640, 343, 27, P.amber, 'center', 'Georgia', true);
  text(ctx, `Days survived  ${game.player.nightsSurvived}    Kills  ${game.player.kills}    Crafts  ${game.player.crafts}`, 640, 384, 16, P.cream, 'center');
  text(ctx, `Best days: ${game.bestDays}`, 640, 419, 14, '#b9ad86', 'center');
  text(ctx, 'PRESS R TO TRY AGAIN', 640, 480, 23, '#f4d192', 'center', 'Georgia', true);
}

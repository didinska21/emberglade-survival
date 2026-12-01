import { PALETTE as P, SEASONS, TUNING, VIEW } from './config.js';
import { Random, clamp } from './random.js';
import { drawGameOver, drawHUD, drawPause, drawTitle, text, leaf } from './hud.js';
import { nearestNode } from './world.js';

const TAU = Math.PI * 2;

function ellipse(ctx, x, y, rx, ry, color, angle = 0) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, angle, 0, TAU); ctx.fill();
}

function polygon(ctx, points, fill, stroke = null) {
  ctx.beginPath(); points.forEach(([x, y], i) => i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); }
}

function pine(ctx, x, y, scale = 1, hue = .4, depleted = false) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ellipse(ctx, 10, 4, depleted ? 20 : 37, 10, '#0a1f204f');
  if (depleted) { ctx.fillStyle = '#6f5435'; ctx.fillRect(-9, -15, 18, 19); ellipse(ctx, 0, -15, 10, 4, '#a98b56'); ellipse(ctx, 0, -15, 5, 2, '#6d5336'); ctx.restore(); return; }
  polygon(ctx, [[-7, 5], [-8, -83], [5, -85], [11, 6]], '#55422b', '#142c26');
  ctx.strokeStyle = '#8b6740'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-2, -60); ctx.lineTo(2, 0); ctx.stroke();
  const shades = hue > .5 ? ['#1a3b31', '#244d3b', '#2d5a40', '#386249'] : ['#153c36', '#1d4940', '#285649', '#31614e'];
  const tiers = [[62, -49, -10], [50, -83, -39], [37, -112, -66], [24, -133, -96]];
  tiers.forEach(([width, top, base], i) => {
    polygon(ctx, [[0, top], [-width, base], [-width * .58, base - 4], [-width * .42, base + 2], [0, base + 5], [width * .65, base], [width, base - 2]], shades[i], '#102c2780');
    ctx.strokeStyle = '#72926c45'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-width * .45, base - 7); ctx.lineTo(0, top + 13); ctx.lineTo(width * .36, base - 11); ctx.stroke();
  });
  ctx.restore();
}

function boulder(ctx, x, y, scale = 1, iron = false) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ellipse(ctx, 5, 5, 30, 11, '#09252266');
  polygon(ctx, [[-30, 0], [-25, -25], [-9, -41], [13, -38], [29, -22], [31, 0], [10, 9], [-15, 7]], iron ? '#555b55' : '#63786e', '#233d35');
  polygon(ctx, [[-25, -25], [-9, -41], [13, -38], [29, -22], [3, -13]], iron ? '#7a7c68' : '#91a08a');
  polygon(ctx, [[3, -13], [29, -22], [31, 0], [10, 9]], iron ? '#454f49' : '#50675e');
  ctx.strokeStyle = iron ? '#d49168' : '#cad4ad55'; ctx.lineWidth = iron ? 3 : 1;
  ctx.beginPath(); ctx.moveTo(-17, -8); ctx.lineTo(-8, -18); ctx.lineTo(2, -15); ctx.lineTo(10, -31); ctx.stroke();
  if (iron) { ctx.strokeStyle = '#b77355'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-3, 0); ctx.lineTo(8, -10); ctx.lineTo(20, -8); ctx.stroke(); }
  else { leaf(ctx, -13, -2, 5, '#a1ac71'); leaf(ctx, -20, -5, 5, '#80985c'); }
  ctx.restore();
}

function grass(ctx, x, y, scale = 1, time = 0, herb = false) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  for (let i = 0; i < 7; i += 1) {
    const lean = Math.sin(time + i) * 3;
    const xx = (i - 3) * 4;
    ctx.strokeStyle = herb ? (i % 2 ? '#9bd7a3' : '#568e79') : (i % 2 ? '#8baf6c' : '#477a53'); ctx.lineWidth = herb ? 2 : 2.5;
    ctx.beginPath(); ctx.moveTo(xx, 3); ctx.quadraticCurveTo(xx + lean, -15, xx + (i - 3) * 3 + lean, -24 - (i % 3) * 5); ctx.stroke();
    if (herb && i % 2 === 0) { ellipse(ctx, xx + lean, -27, 4, 3, '#d6edbd'); ellipse(ctx, xx + lean - 2, -23, 3, 4, '#8dd3ac'); }
  }
  ctx.restore();
}

function berryBush(ctx, x, y) {
  ellipse(ctx, x, y + 3, 29, 10, '#0b2a2377');
  for (let i = 0; i < 7; i += 1) {
    const xx = x + Math.sin(i * 2.4) * 19; const yy = y - 10 + Math.cos(i * 2.4) * 11;
    ellipse(ctx, xx, yy, 14, 14, i % 2 ? '#345c3a' : '#456f43');
    ellipse(ctx, xx + 2, yy - 3, 3.5, 3.5, '#bd5772'); ellipse(ctx, xx + 1, yy - 4, 1, 1, '#f2b799');
    if (i % 2) ellipse(ctx, xx - 4, yy + 3, 3, 3, '#d67a78');
  }
}

function mushrooms(ctx, x, y) {
  for (const [ox, oy, s] of [[-9, 0, .8], [7, 3, 1.1], [1, -12, .65]]) {
    ctx.save(); ctx.translate(x + ox, y + oy); ctx.scale(s, s);
    ellipse(ctx, 0, 3, 9, 3, '#122e2766'); ctx.fillStyle = '#d8d0a6'; ctx.fillRect(-3, -8, 6, 12);
    ellipse(ctx, 0, -9, 12, 8, '#b95d43'); ellipse(ctx, 0, -11, 10, 5, '#d28a5b');
    ellipse(ctx, -4, -12, 2, 2, '#eadaad'); ellipse(ctx, 5, -10, 2, 1.6, '#eadaad'); ctx.restore();
  }
}

function flint(ctx, x, y) {
  ellipse(ctx, x + 1, y + 2, 19, 6, '#0f292866');
  for (const [ox, oy, s] of [[-10, 0, 1], [7, 3, .7], [5, -8, .5]]) {
    polygon(ctx, [[x + ox - s * 9, y + oy], [x + ox - s * 2, y + oy - s * 21], [x + ox + s * 10, y + oy - s * 5], [x + ox + s * 5, y + oy + s * 3]], '#829d9b', '#284943');
    polygon(ctx, [[x + ox - s * 2, y + oy - s * 21], [x + ox + s * 2, y + oy - s * 5], [x + ox - s * 9, y + oy]], '#c1d5bc');
  }
}

function hare(ctx, animal, time) {
  if (!animal.alive) return;
  const hop = Math.abs(Math.sin(animal.phase * 2)) * 3;
  ellipse(ctx, animal.x, animal.y + 3, 11, 4, '#102c2880');
  ellipse(ctx, animal.x, animal.y - 5 - hop, 11, 8, '#cda571'); ellipse(ctx, animal.x + 8, animal.y - 9 - hop, 7, 6, '#e0bd88');
  ellipse(ctx, animal.x + 6, animal.y - 21 - hop, 2.5, 9, '#c6a674', -.17); ellipse(ctx, animal.x + 12, animal.y - 20 - hop, 2.5, 9, '#c6a674', .2);
  ellipse(ctx, animal.x - 10, animal.y - 7 - hop, 4, 4, '#ead5a2'); ellipse(ctx, animal.x + 11, animal.y - 10 - hop, 1.7, 1.7, '#ec9361');
  if (Math.sin(time + animal.phase) > .3) ellipse(ctx, animal.x - 3, animal.y - 13 - hop, 1.7, 1, '#ffa15e');
}

function campfire(ctx, x, y, time) {
  const light = ctx.createRadialGradient(x, y - 9, 5, x, y - 9, 155);
  light.addColorStop(0, '#ffb15446'); light.addColorStop(.4, '#ee9c3d21'); light.addColorStop(1, '#f09b3d00'); ctx.fillStyle = light; ctx.fillRect(x - 160, y - 170, 320, 320);
  ellipse(ctx, x, y + 7, 41, 18, '#1b231d99');
  for (let i = 0; i < 10; i += 1) {
    const angle = i * TAU / 10;
    ellipse(ctx, x + Math.cos(angle) * 34, y + Math.sin(angle) * 15, 8, 6, i % 2 ? '#7c7964' : '#565c50', angle);
  }
  ctx.save(); ctx.translate(x, y); ctx.rotate(.25); ctx.fillStyle = '#624026'; ctx.fillRect(-27, -2, 55, 9); ctx.fillStyle = '#a26735'; ctx.fillRect(-24, -1, 49, 3); ctx.rotate(-.5); ctx.fillStyle = '#7b4727'; ctx.fillRect(-25, -1, 49, 8); ctx.restore();
  for (let i = 0; i < 5; i += 1) {
    const flicker = Math.sin(time * (9 + i) + i * 2) * 6;
    const height = 37 + (i % 2) * 10 + flicker; const xx = x + (i - 2) * 6;
    ctx.fillStyle = i % 2 ? '#ffb746' : '#e36c30'; ctx.beginPath(); ctx.moveTo(xx - 13, y - 2); ctx.quadraticCurveTo(xx - 22, y - 16, xx + Math.sin(time * 4) * 8, y - height); ctx.quadraticCurveTo(xx + 16, y - 18, xx + 10, y - 2); ctx.fill();
  }
  ellipse(ctx, x, y - 10, 9, 14, '#ffe090');
  for (let i = 0; i < 9; i += 1) {
    const progress = (time * .45 + i * .193) % 1;
    ellipse(ctx, x + Math.sin(i * 4 + time) * (8 + progress * 29), y - 28 - progress * 102, 1.3, 2, `rgba(255,182,89,${1 - progress})`);
  }
  ctx.strokeStyle = '#715333'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 44, y - 3); ctx.lineTo(x - 25, y - 57); ctx.lineTo(x + 27, y - 3); ctx.stroke();
  ctx.strokeStyle = '#3b3023'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x - 25, y - 57); ctx.lineTo(x - 8, y - 26); ctx.stroke();
  ellipse(ctx, x - 8, y - 17, 13, 9, '#292b24'); ctx.fillStyle = '#706a4b'; ctx.fillRect(x - 20, y - 25, 24, 5);
}

function structure(ctx, item, time) {
  const { x, y, type } = item;
  if (type === 'campfire') { campfire(ctx, x, y, time); return; }
  if (type === 'shelter') {
    ellipse(ctx, x + 6, y + 6, 82, 23, '#0c242370');
    polygon(ctx, [[x - 69, y - 7], [x - 8, y - 112], [x + 71, y - 15], [x + 46, y + 17], [x - 53, y + 19]], '#403b29', '#192d25');
    polygon(ctx, [[x - 8, y - 112], [x + 65, y - 19], [x + 46, y + 17], [x - 8, y - 77]], '#705c35', '#342b1e');
    polygon(ctx, [[x - 8, y - 112], [x - 75, y + 4], [x - 45, y + 12], [x - 8, y - 73], [x + 42, y + 16], [x + 68, y + 7]], '#927344', '#493e27');
    polygon(ctx, [[x - 8, y - 74], [x - 45, y + 12], [x + 43, y + 16]], '#15211c', '#a0834c');
    polygon(ctx, [[x - 8, y - 72], [x - 45, y + 12], [x - 18, y + 5], [x + 4, y - 42]], '#b49b62');
    for (let i = 0; i < 6; i += 1) { ctx.strokeStyle = '#b8a16b40'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 8 + i * 7, y - 104 + i * 13); ctx.lineTo(x - 68 + i * 8, y + 3); ctx.stroke(); }
    ctx.strokeStyle = '#bea16b'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x - 8, y - 117); ctx.lineTo(x - 77, y + 8); ctx.moveTo(x - 8, y - 117); ctx.lineTo(x + 70, y + 9); ctx.stroke();
    ctx.fillStyle = '#6d7550'; ctx.fillRect(x - 15, y + 2, 37, 10); ctx.fillStyle = '#b39b6c'; ctx.fillRect(x - 12, y + 2, 10, 10);
    leaf(ctx, x + 35, y - 34, 8, '#889362');
  } else if (type === 'wall') {
    ellipse(ctx, x + 3, y + 9, 43, 12, '#11282480');
    for (let row = 0; row < 2; row += 1) for (let col = 0; col < 3; col += 1) {
      const xx = x - 40 + col * 27 + (row === 0 ? 2 : 0); const yy = y - row * 20;
      ctx.fillStyle = row === 0 ? '#63756a' : '#83917a'; ctx.fillRect(xx, yy - 18, 26, 18); ctx.strokeStyle = '#344d43'; ctx.strokeRect(xx + .5, yy - 17.5, 25, 17);
      ctx.fillStyle = '#b9b68a50'; ctx.fillRect(xx + 3, yy - 17, 19, 2);
    }
    leaf(ctx, x - 21, y - 33, 5, '#8caa68');
    if (item.health < 80) { ctx.fillStyle = '#1a1b13'; ctx.fillRect(x - 25, y + 18, 50, 3); ctx.fillStyle = '#c99f67'; ctx.fillRect(x - 25, y + 18, 50 * item.health / 80, 3); }
  } else if (type === 'trap') {
    ellipse(ctx, x, y + 3, 34, 17, '#172a2180');
    polygon(ctx, [[x - 30, y - 6], [x + 13, y - 18], [x + 34, y + 5], [x - 13, y + 18]], '#4e4329', '#836140');
    for (let i = 0; i < 6; i += 1) { const xx = x - 22 + i % 3 * 18; const yy = y - 2 + Math.floor(i / 3) * 12; polygon(ctx, [[xx - 4, yy + 4], [xx + 2, yy - 20], [xx + 7, yy + 5]], '#b7a876', '#6e6746'); }
    ctx.strokeStyle = '#b6995e'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x - 26, y + 3); ctx.lineTo(x + 24, y - 11); ctx.stroke();
  }
}

function player(ctx, p, time) {
  ctx.save(); ctx.translate(p.x, p.y);
  ellipse(ctx, 2, 7, 18, 7, '#08251fb3');
  const facing = Math.atan2(p.facingY, p.facingX);
  const stride = p.moving ? Math.sin(time * 13) * 4 : 0;
  ctx.fillStyle = '#3c3128'; ctx.fillRect(-9, 0 + stride, 7, 12); ctx.fillRect(4, 0 - stride, 7, 12);
  polygon(ctx, [[-13, -26], [9, -27], [19, 9], [1, 6], [-17, 10]], p.hurtFlash > 0 ? '#e5c4a0' : '#d0a95c', '#403d27');
  polygon(ctx, [[-11, -25], [-18, 7], [-6, 6], [-4, -19]], '#879260');
  ctx.strokeStyle = '#766839'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-1, -19); ctx.lineTo(1, 6); ctx.stroke();
  ctx.fillStyle = '#5c492f'; ctx.fillRect(-10, -3, 22, 4); ctx.fillStyle = '#d6ba7c'; ctx.fillRect(1, -4, 4, 5);
  ellipse(ctx, 0, -29, 11, 11, '#422f25'); ellipse(ctx, 2, -28, 8, 8, '#d8bb88');
  polygon(ctx, [[-11, -34], [-4, -43], [7, -39], [12, -32], [2, -33], [-6, -29]], '#49382a');
  ctx.fillStyle = '#263d33'; ctx.fillRect(4 + Math.cos(facing) * 2, -30, 2, 2);
  polygon(ctx, [[-10, -20], [10, -22], [9, -16], [-7, -13], [-25, -16]], '#a45b3a');
  ctx.save(); ctx.rotate(facing);
  ctx.strokeStyle = '#d1b07c'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(6, -10); ctx.lineTo(18, p.attackFlash > 0 ? -8 : 0); ctx.stroke();
  if (p.ranged && p.tools.bow) {
    ctx.strokeStyle = '#b28b4d'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(20, -8, 20, -1.35, 1.35); ctx.stroke(); ctx.strokeStyle = '#d0c799'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(24, -27); ctx.lineTo(24, 11); ctx.stroke();
  } else {
    const extension = p.attackFlash > 0 ? 22 : 0;
    ctx.strokeStyle = '#9b7a45'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(4 + extension, 0); ctx.lineTo((p.tools.spear ? 77 : 43) + extension, -9); ctx.stroke();
    if (p.tools.spear && p.gatherFlash <= 0) polygon(ctx, [[73 + extension, -14], [93 + extension, -11], [74 + extension, -4]], '#c1cec0', '#5f7060');
    else polygon(ctx, [[36 + extension, -20], [50 + extension, -21], [48 + extension, -6], [36 + extension, -3]], '#a6b29a', '#52674e');
    if (p.attackFlash > 0) {
      ctx.strokeStyle = '#f6d991b3'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(8, -6, 92, -.85, .72); ctx.stroke();
      ctx.strokeStyle = '#efa64c5e'; ctx.lineWidth = 11; ctx.beginPath(); ctx.arc(8, -6, 84, -.83, .55); ctx.stroke();
    }
  }
  ctx.restore();
  if (p.torchTime > 0) {
    ctx.strokeStyle = '#8b6538'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-12, -14); ctx.lineTo(-21, -32); ctx.stroke();
    ellipse(ctx, -21, -36, 5, 10 + Math.sin(time * 9) * 2, '#ffb24c'); ellipse(ctx, -21, -35, 3, 6, '#ffe2a1');
  }
  if (p.gatherFlash > 0) {
    for (let i = 0; i < 5; i += 1) ellipse(ctx, 31 + Math.sin(i * 2) * 25, -26 + Math.cos(i * 2) * 19, 2, 2, '#dfc68a');
  }
  ctx.restore();
}

function threat(ctx, enemy, p, time, dangerGlow = false) {
  if (enemy.dead) return;
  const { x, y, key } = enemy;
  if (dangerGlow) {
    ctx.save();
    const radius = enemy.radius + 22;
    const glow = ctx.createRadialGradient(x, y + 4, 3, x, y + 4, radius);
    glow.addColorStop(0, '#f76c484d'); glow.addColorStop(1, '#e44b3700');
    ctx.fillStyle = glow; ctx.fillRect(x - radius, y + 4 - radius, radius * 2, radius * 2);
    ctx.strokeStyle = '#ff8069cc'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(x, y + 8, enemy.radius + 13, 12, 0, -.2, Math.PI * 1.65); ctx.stroke();
    ctx.shadowColor = '#ffc08b'; ctx.shadowBlur = 4;
  }
  ellipse(ctx, x, y + 5, enemy.radius + 3, 8, '#071f237d');
  if (key === 'wolf') {
    const angle = Math.atan2(p.y - y, p.x - x);
    ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
    const stride = Math.sin(enemy.phase * 5) * 8;
    ctx.strokeStyle = '#708c87'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (const [xx, yy] of [[-14, -10], [-14, 10], [12, -10], [12, 10]]) { ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + stride * (xx > 0 ? 1 : -1), yy + Math.sign(yy) * 9); ctx.stroke(); }
    polygon(ctx, [[-25, 0], [-49, -12], [-38, 4], [-23, 8]], '#8a9e97');
    ellipse(ctx, 0, -1, 27, 15, enemy.hitFlash > 0 ? '#f5e1b5' : '#94aaa1');
    polygon(ctx, [[-10, -12], [5, -13], [15, -7], [4, -3], [-16, -3]], '#c0cdb7');
    polygon(ctx, [[12, -12], [24, -21], [26, -9], [41, -4], [42, 4], [25, 11], [18, 16], [13, 6]], '#b1c2b5', '#4b6b65');
    ellipse(ctx, 29, -5, 3, 2, '#ffbd62'); ellipse(ctx, 39, 0, 3, 3, '#233e37');
    if (enemy.lunge > 0) { ctx.strokeStyle = '#b4c7b672'; ctx.lineWidth = 2; for (let i = 0; i < 3; i += 1) { ctx.beginPath(); ctx.moveTo(-37 - i * 5, -12 + i * 11); ctx.lineTo(-59 - i * 7, -12 + i * 11); ctx.stroke(); } }
    ctx.restore();
  } else if (key === 'stalker') {
    const sway = Math.sin(enemy.phase) * 3;
    ctx.strokeStyle = '#5c7650'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 7, y - 8); ctx.lineTo(x - 13 - sway, y + 10); ctx.moveTo(x + 7, y - 8); ctx.lineTo(x + 14 + sway, y + 10); ctx.stroke();
    polygon(ctx, [[x - 11, y - 52], [x + 12, y - 50], [x + 24, y - 8], [x + 5, y - 3], [x - 22, y - 7]], '#3f5b39', '#192e24');
    for (let i = 0; i < 7; i += 1) leaf(ctx, x + Math.sin(i * 3) * 19, y - 17 - i * 4, 8, i % 2 ? '#74874b' : '#4b6b3f', i);
    ctx.strokeStyle = '#768354'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x - 12, y - 43); ctx.lineTo(x - 27, y - 57); ctx.lineTo(x - 25, y - 72); ctx.moveTo(x - 26, y - 58); ctx.lineTo(x - 37, y - 61); ctx.moveTo(x + 12, y - 43); ctx.lineTo(x + 26, y - 58); ctx.lineTo(x + 23, y - 73); ctx.moveTo(x + 26, y - 58); ctx.lineTo(x + 37, y - 63); ctx.stroke();
    ellipse(ctx, x, y - 47, 12, 13, '#52644a'); ctx.fillStyle = '#efb773'; ctx.fillRect(x - 8, y - 50, 5, 3); ctx.fillRect(x + 4, y - 50, 5, 3);
    ctx.strokeStyle = '#5b7148'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - 18, y - 36); ctx.lineTo(x - 32, y - 13); ctx.lineTo(x - 40, y - 5); ctx.moveTo(x + 18, y - 36); ctx.lineTo(x + 34, y - 14); ctx.lineTo(x + 42, y - 7); ctx.stroke();
  } else if (key === 'wisp') {
    const float = Math.sin(time * 3 + enemy.phase) * 8;
    const glow = ctx.createRadialGradient(x, y - 22 + float, 2, x, y - 22 + float, 53); glow.addColorStop(0, '#91e5cc81'); glow.addColorStop(1, '#6bcbb900'); ctx.fillStyle = glow; ctx.fillRect(x - 54, y - 77 + float, 108, 108);
    ctx.strokeStyle = '#85d9c580'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 6, y - 11 + float); ctx.bezierCurveTo(x + 20, y + 14, x - 28, y + 18, x + Math.sin(enemy.phase) * 15, y + 35); ctx.stroke();
    ellipse(ctx, x, y - 22 + float, 13, 17, '#90dac5'); ellipse(ctx, x, y - 27 + float, 8, 10, '#d2f3da');
    ctx.fillStyle = '#254c48'; ctx.fillRect(x - 6, y - 26 + float, 3, 4); ctx.fillRect(x + 3, y - 26 + float, 3, 4);
    for (let i = 0; i < 4; i += 1) ellipse(ctx, x + Math.sin(time + i * 1.6) * 25, y - 19 + Math.cos(time + i * 1.6) * 21, 1.5, 1.5, '#c9f3c7');
  } else {
    ellipse(ctx, x - 22, y + 6, 10, 14, '#4c3930'); ellipse(ctx, x + 23, y + 6, 10, 14, '#4c3930');
    ellipse(ctx, x, y - 22, 36, 34, '#684331'); ellipse(ctx, x - 20, y - 53, 10, 11, '#8a523a'); ellipse(ctx, x + 20, y - 53, 10, 11, '#8a523a'); ellipse(ctx, x, y - 44, 27, 23, '#885338'); ellipse(ctx, x, y - 35, 17, 12, '#c07c4a');
    ellipse(ctx, x - 11, y - 48, 4, 3, '#ffc477'); ellipse(ctx, x + 11, y - 48, 4, 3, '#ffc477'); ellipse(ctx, x, y - 38, 7, 4, '#392c24');
    ctx.strokeStyle = '#ef8b4e'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 20, y - 24); ctx.lineTo(x - 12, y - 10); ctx.moveTo(x, y - 22); ctx.lineTo(x + 5, y - 7); ctx.moveTo(x + 17, y - 25); ctx.lineTo(x + 23, y - 11); ctx.stroke();
  }
  if (enemy.hpNow < enemy.hp) { ctx.fillStyle = '#17231e'; ctx.fillRect(x - 20, y + 18, 40, 4); ctx.fillStyle = '#d47b56'; ctx.fillRect(x - 20, y + 18, 40 * Math.max(0, enemy.hpNow / enemy.hp), 4); }
  if (dangerGlow) ctx.restore();
}

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas; this.ctx = canvas.getContext('2d');
    this.ground = document.createElement('canvas'); this.dark = document.createElement('canvas'); this.dark.width = VIEW.width; this.dark.height = VIEW.height;
    this.cachedSeed = null; this.cachedSeason = null;
    const rng = new Random('weather');
    this.weather = Array.from({ length: 170 }, () => ({ x: rng.next() * VIEW.width, y: rng.next() * VIEW.height, speed: rng.range(.6, 1.8), phase: rng.range(0, TAU), size: rng.range(1, 2.5) }));
  }

  prepareGround(game) {
    if (this.cachedSeed === game.world.seed && this.cachedSeason === game.seasonIndex) return;
    this.cachedSeed = game.world.seed; this.cachedSeason = game.seasonIndex;
    const { world } = game; const rng = new Random(`${world.seed}-floor`); const season = SEASONS[game.seasonIndex];
    this.ground.width = world.width; this.ground.height = world.height; const ctx = this.ground.getContext('2d');
    ctx.fillStyle = season.ground; ctx.fillRect(0, 0, world.width, world.height);
    for (let i = 0; i < 330; i += 1) ellipse(ctx, rng.range(0, world.width), rng.range(0, world.height), rng.range(15, 75), rng.range(8, 35), i % 2 ? '#87965a08' : '#031d1e0a');
    for (let i = 0; i < 12500; i += 1) {
      const x = rng.range(0, world.width); const y = rng.range(0, world.height);
      ctx.fillStyle = i % 3 === 0 ? '#c1ba7911' : i % 3 === 1 ? '#071d211d' : '#8ca16d15'; ctx.fillRect(x, y, rng.range(1, 4), 1.5);
    }
    const { x, y } = world.camp;
    const clearing = ctx.createRadialGradient(x, y, 35, x, y, 265); clearing.addColorStop(0, '#9a81542b'); clearing.addColorStop(.7, '#7b7e4320'); clearing.addColorStop(1, '#8a7b3b00'); ctx.fillStyle = clearing; ctx.fillRect(x - 270, y - 270, 540, 540);
    ctx.strokeStyle = '#b9a67c15'; ctx.lineWidth = 14; ctx.beginPath(); ctx.ellipse(x, y, 174, 133, -.13, 0, TAU); ctx.stroke();
    ctx.strokeStyle = '#bca9710d'; ctx.lineWidth = 38; ctx.beginPath(); ctx.moveTo(x - 320, y + 190); ctx.quadraticCurveTo(x - 40, y - 55, x + 320, y - 170); ctx.stroke();
    for (const pond of world.ponds) {
      ctx.strokeStyle = '#7e966044'; ctx.lineWidth = 13; ctx.beginPath(); ctx.ellipse(pond.x, pond.y, pond.r + 10, pond.r * .66 + 10, .1, 0, TAU); ctx.stroke();
      ellipse(ctx, pond.x, pond.y, pond.r, pond.r * .68, '#16404a', .1);
      ellipse(ctx, pond.x + 2, pond.y - 8, pond.r - 17, pond.r * .54, '#28565b', .1);
      for (let i = 0; i < 10; i += 1) { const xx = pond.x + Math.cos(i * 3.8) * pond.r * .75; const yy = pond.y + Math.sin(i * 3.8) * pond.r * .5; ellipse(ctx, xx, yy, 8, 4, '#5e8657'); }
      ctx.strokeStyle = '#a1c8b32d'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(pond.x, pond.y, pond.r * .7, pond.r * .35, .1, -.4, 1.2); ctx.stroke();
    }
  }

  drawWorld(game) {
    const ctx = this.ctx; const cam = game.camera;
    this.prepareGround(game);
    ctx.fillStyle = '#172925'; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.save(); ctx.translate(-cam.x, -cam.y); ctx.drawImage(this.ground, 0, 0);
    const visible = (item) => item.x > cam.x - 100 && item.x < cam.x + VIEW.width + 100 && item.y > cam.y - 100 && item.y < cam.y + VIEW.height + 160;
    for (const tuft of game.world.grassTufts.filter(visible)) grass(ctx, tuft.x, tuft.y, .35, game.time * .5 + tuft.phase);
    const actors = [game.player, ...game.threats.enemies.filter((enemy) => !enemy.dead)];
    const environment = (item, width, height, draw) => {
      // Fade a canopy or roof when it would conceal a living actor behind it.
      const coversActor = actors.some((actor) => Math.abs(actor.x - item.x) < width && actor.y < item.y + 3 && actor.y > item.y - height);
      ctx.save(); if (coversActor) ctx.globalAlpha = .23; draw(); ctx.restore();
    };
    const things = [];
    for (const item of game.world.decor.filter(visible)) things.push({ y: item.y, draw: () => environment(item, 60 * item.scale, 140 * item.scale, () => pine(ctx, item.x, item.y, item.type === 'stump' ? .7 : item.scale, item.hue, item.type === 'stump')) });
    for (const node of game.world.nodes.filter(visible)) {
      things.push({ y: node.y, draw: () => environment(node, node.kind === 'pine' ? 65 : 35, node.kind === 'pine' ? 145 : 47, () => {
        if (!node.active) {
          if (node.kind === 'pine') {
            pine(ctx, node.x, node.y, .7, .3, true);
            if (node.fallTime > 0) { ctx.save(); ctx.translate(node.x, node.y); ctx.rotate((.5 - node.fallTime) * 1.4); pine(ctx, 0, 0, .9, node.phase % 1); ctx.restore(); }
          }
          return;
        }
        if (node.kind === 'pine') pine(ctx, node.x, node.y, .88 + node.phase % .25, node.phase % 1);
        else if (node.kind === 'boulder' || node.kind === 'iron') boulder(ctx, node.x, node.y, .8, node.kind === 'iron');
        else if (node.kind === 'berry') berryBush(ctx, node.x, node.y);
        else if (node.kind === 'mushroom') mushrooms(ctx, node.x, node.y);
        else if (node.kind === 'flint') flint(ctx, node.x, node.y);
        else grass(ctx, node.x, node.y, .9, game.time * .5 + node.phase, node.kind === 'herb');
      }) });
    }
    if (game.world.structures.length > 1) {
      const { x, y } = game.world.camp;
      things.push({ y: y - 37, draw: () => {
        for (let i = 0; i < Math.min(7, Math.floor(game.player.inventory.wood / 4) + 1); i += 1) { const yy = y - 60 - Math.floor(i / 3) * 9; const xx = x + 87 + (i % 3) * 12; ctx.fillStyle = '#85613d'; ctx.fillRect(xx - 13, yy, 27, 8); ellipse(ctx, xx + 14, yy + 4, 4, 4, '#bfa375'); }
        boulder(ctx, x + 119, y - 41, .32); boulder(ctx, x + 134, y - 42, .24);
      } });
    }
    for (const item of game.world.structures) things.push({ y: item.y, draw: () => item.type === 'shelter' || item.type === 'wall' ? environment(item, item.type === 'shelter' ? 75 : 43, item.type === 'shelter' ? 123 : 49, () => structure(ctx, item, game.time)) : structure(ctx, item, game.time) });
    for (const item of game.world.hares.filter(visible)) things.push({ y: item.y, draw: () => hare(ctx, item, game.time) });
    for (const enemy of game.threats.enemies.filter(visible)) things.push({ y: enemy.y + 2, draw: () => threat(ctx, enemy, game.player, game.time, game.isNight && game.shotName === 'siege') });
    things.push({ y: game.player.y + 1, draw: () => player(ctx, game.player, game.time) });
    things.sort((a, b) => a.y - b.y).forEach((item) => item.draw());
    for (const arrow of game.threats.projectiles) {
      const t = 1 - arrow.time / arrow.total; const x = arrow.x + (arrow.tx - arrow.x) * t; const y = arrow.y + (arrow.ty - arrow.y) * t;
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(arrow.ty - arrow.y, arrow.tx - arrow.x)); ctx.strokeStyle = '#e9d8a5'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(7, 0); ctx.stroke(); polygon(ctx, [[6, -3], [13, 0], [6, 3]], '#bec7b1'); ctx.restore();
    }
    ctx.restore();
    this.drawLighting(game);
    this.drawWeather(game);
    const node = nearestNode(game.world, game.player);
    if (node && game.mode === 'play') {
      const nx = node.x - cam.x; const ny = node.y - cam.y;
      ctx.strokeStyle = '#e2c47b77'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(nx, ny + 7, 29, 13, 0, 0, TAU); ctx.stroke();
      text(ctx, node.kind === 'iron' && !game.player.tools.pickaxe ? 'PICKAXE REQUIRED' : 'E · GATHER', nx, ny + 36, 11, '#eadba4', 'center', 'sans-serif', true);
    }
  }

  drawLighting(game) {
    const ctx = this.ctx;
    if (game.isNight) {
      const dark = this.dark.getContext('2d'); dark.clearRect(0, 0, VIEW.width, VIEW.height); dark.globalCompositeOperation = 'source-over'; dark.fillStyle = '#06141eb3'; dark.fillRect(0, 0, VIEW.width, VIEW.height);
      dark.globalCompositeOperation = 'destination-out';
      const light = (x, y, radius) => { const gradient = dark.createRadialGradient(x, y, 10, x, y, radius); gradient.addColorStop(0, '#000000f2'); gradient.addColorStop(.45, '#000000be'); gradient.addColorStop(1, '#00000000'); dark.fillStyle = gradient; dark.fillRect(x - radius, y - radius, radius * 2, radius * 2); };
      for (const item of game.world.structures.filter((structure) => structure.type === 'campfire')) light(item.x - game.camera.x, item.y - game.camera.y - 12, 260);
      light(game.player.x - game.camera.x, game.player.y - game.camera.y - 17, game.player.torchTime > 0 ? 186 : 80);
      dark.globalCompositeOperation = 'source-over'; ctx.drawImage(this.dark, 0, 0);
    } else {
      const sun = ctx.createLinearGradient(0, 0, VIEW.width, VIEW.height); sun.addColorStop(0, '#e7cc8330'); sun.addColorStop(.55, '#cecc7f07'); sun.addColorStop(1, '#122a2a19'); ctx.fillStyle = sun; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
      if (game.phase < .13) { const dawn = ctx.createLinearGradient(0, 0, VIEW.width, 0); dawn.addColorStop(0, '#f2c57826'); dawn.addColorStop(1, '#e5bc7b00'); ctx.fillStyle = dawn; ctx.fillRect(0, 0, VIEW.width, VIEW.height); }
    }
    const vignette = ctx.createRadialGradient(660, 350, 240, 640, 360, 770); vignette.addColorStop(0, '#02191600'); vignette.addColorStop(1, '#02171599'); ctx.fillStyle = vignette; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }

  drawWeather(game) {
    const ctx = this.ctx; const weather = SEASONS[game.seasonIndex].weather; const time = game.time;
    ctx.save();
    for (let i = 0; i < this.weather.length; i += 1) {
      const p = this.weather[i];
      const x = (p.x + time * p.speed * (weather === 'rain' ? 42 : 9)) % VIEW.width;
      const y = (p.y + time * p.speed * (weather === 'rain' ? 310 : weather === 'snow' ? 20 : -9) % VIEW.height + VIEW.height) % VIEW.height;
      if (weather === 'rain' && i < 95) { ctx.strokeStyle = game.isNight ? '#a4c5c925' : '#a9d2c229'; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 4, y + 17 * p.speed); ctx.stroke(); }
      else if (weather === 'snow') ellipse(ctx, x + Math.sin(time + p.phase) * 18, y, p.size, p.size, '#dae9df70');
      else if (weather === 'embers' || (game.isNight && i > 140)) ellipse(ctx, x + Math.sin(time + p.phase) * 12, y, p.size * .7, p.size, '#e99a627d');
      else if (i > 120 && i < 145) ellipse(ctx, x + Math.sin(time + p.phase) * 13, y, 1.5, 1.5, `rgba(207,221,143,${.35 + Math.sin(time * 1.2 + p.phase) * .28})`);
    }
    if (weather === 'heat') { ctx.fillStyle = '#dcad5b07'; for (let i = 0; i < 4; i += 1) ctx.fillRect(0, 320 + i * 59 + Math.sin(time * 1.5 + i) * 15, VIEW.width, 14); }
    ctx.restore();
  }

  drawThreatArrows(game) {
    const ctx = this.ctx;
    if (!game.isNight) return;
    for (const enemy of game.threats.enemies) {
      if (enemy.dead) continue;
      const sx = enemy.x - game.camera.x; const sy = enemy.y - game.camera.y;
      if (sx > 10 && sx < VIEW.width - 10 && sy > 92 && sy < 609) continue;
      const px = game.player.x - game.camera.x; const py = game.player.y - game.camera.y;
      const dx = sx - px; const dy = sy - py; const ratio = Math.min(Math.abs((dx > 0 ? 1265 - px : px - 14) / (dx || 1)), Math.abs((dy > 0 ? 607 - py : py - 101) / (dy || 1)));
      const x = clamp(px + dx * ratio, 13, 1267); const y = clamp(py + dy * ratio, 102, 607);
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(dy, dx)); polygon(ctx, [[10, 0], [-6, -6], [-3, 0], [-6, 6]], '#edac68', '#482e22'); ctx.restore();
    }
  }

  paint(game) {
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.drawWorld(game); drawHUD(this.ctx, game); this.drawThreatArrows(game);
    if (game.mode === 'title') drawTitle(this.ctx, game);
    else if (game.mode === 'pause') drawPause(this.ctx);
    else if (game.mode === 'gameover') drawGameOver(this.ctx, game);
  }
}

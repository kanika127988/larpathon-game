// Animated Japanese scenery, all drawn in code on a 1280 x 720 stage
const W = 1280, H = 720;
let c; // current drawing context (set by game.js)
const seed = (i, k = 1) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
function grad(y0, y1, stops) { const x = c.createLinearGradient(0, y0, 0, y1); stops.forEach((s, i) => x.addColorStop(i / (stops.length - 1), s)); return x; }
const rect = (f, x, y, w, h) => { c.fillStyle = f; c.fillRect(x, y, w, h); };
const disc = (f, x, y, r) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const poly = (f, pts) => { c.fillStyle = f; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.fill(); };
function glow(x, y, r, color) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, color); g.addColorStop(1, 'transparent'); rect(g, x - r, y - r, r * 2, r * 2); }
function ridge(base, amp, color, s) {
  const pts = [[0, H]];
  for (let x = 0; x <= W; x += 20) pts.push([x, base - amp * (.5 * Math.sin(x / 190 + s) + .3 * Math.sin(x / 71 + s * 3) + .2 * seed(x, s))]);
  pts.push([W, H]); poly(color, pts);
}
function mist(y, t, alpha) { for (let i = 0; i < 6; i++) { const x = (i * 290 + t * (8 + i * 2)) % 1700 - 200; c.save(); c.translate(x, y + i % 3 * 22); c.scale(4, 1); glow(0, 0, 60, `rgba(255,235,235,${alpha})`); c.restore(); } }
function birds(t, color) { c.strokeStyle = color; c.lineWidth = 2; for (let i = 0; i < 7; i++) { const x = (t * 28 + i * 47) % 1500 - 100, y = 150 + seed(i) * 90 + Math.sin(t + i) * 8, f = Math.sin(t * 5 + i) * 6; c.beginPath(); c.moveTo(x - 10, y - f); c.quadraticCurveTo(x - 4, y - 3, x, y); c.quadraticCurveTo(x + 4, y - 3, x + 10, y - f); c.stroke(); } }
function drift(t, n, color, speed, size) { for (let i = 0; i < n; i++) { const x = ((seed(i) * 1500 - t * speed * (.5 + seed(i, 2))) % 1400 + 1400) % 1400 - 60, y = (seed(i, 3) * 760 + t * speed * (.6 + seed(i, 4))) % 760 - 20; c.fillStyle = color; c.beginPath(); c.ellipse(x + Math.sin(t + i) * 14, y, size * (.6 + seed(i, 5)), size * .5, t + i, 0, 7); c.fill(); } }
function branch(x, y, dir, t) {
  c.strokeStyle = '#1d0f18'; c.lineCap = 'round';
  const tips = [[210, 40], [300, 110], [150, 120], [260, -5], [90, 55]];
  tips.forEach(([dx, dy], i) => { c.lineWidth = 12 - i * 1.5; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + dir * dx * .5, y + dy * .2, x + dir * dx, y + dy + Math.sin(t + i) * 3); c.stroke(); });
  tips.forEach(([dx, dy], i) => { for (let j = 0; j < 45; j++) disc(['#f7c4d4', '#e68aab', '#fbe3ea', '#c96a92'][j % 4], x + dir * dx + (seed(j, i + 1) - .5) * 100, y + dy + (seed(j, i + 9) - .5) * 60 + Math.sin(t + i) * 3, 3 + seed(j, i) * 7); });
}
function water(y, t, color) { for (let i = 0; i < 110; i++) { const yy = y + seed(i) * (H - y), w = 20 + seed(i, 2) * 80 * (yy - y + 60) / 250; rect(color, ((seed(i, 3) * W + Math.sin(t * .6 + i) * 30) % W), yy, w, 2); } }
function torii(x, y, s, color) {
  rect(color, x - 150 * s, y - 250 * s, 28 * s, 270 * s); rect(color, x + 122 * s, y - 250 * s, 28 * s, 270 * s);
  rect(color, x - 180 * s, y - 205 * s, 360 * s, 20 * s); rect(color, x - 14 * s, y - 245 * s, 28 * s, 45 * s);
  c.fillStyle = color; c.beginPath(); c.moveTo(x - 230 * s, y - 295 * s); c.quadraticCurveTo(x, y - 245 * s, x + 230 * s, y - 295 * s); c.lineTo(x + 205 * s, y - 248 * s); c.quadraticCurveTo(x, y - 222 * s, x - 205 * s, y - 248 * s); c.fill();
}

const SCENES = [
  t => { // 1: dawn, pagoda and sakura
    rect(grad(0, 560, ['#2e3563', '#9a6a94', '#f2a98c', '#ffe0b5']), 0, 0, W, H);
    glow(850, 330, 360, '#ffd9a088'); disc('#fff1d0', 850, 330, 62);
    ridge(430, 110, '#8b6f9c', 2); mist(420, t, .16); ridge(520, 90, '#5d4a7a', 5); mist(500, -t + 400, .14); ridge(620, 70, '#33274d', 9);
    for (let i = 0; i < 5; i++) { const y = 560 - i * 62, w = 100 - i * 13, x = 1040; rect('#1f1531', x - w * .5, y - 40, w, 46);
      poly('#160e26', [[x - w * 1.25, y - 30], [x - w * .55, y - 62], [x + w * .55, y - 62], [x + w * 1.25, y - 30]]); rect('#ffcf7a', x - 7, y - 24, 14, 18); }
    rect('#1f1531', 1037, 210, 6, 50); birds(t, '#2a1b38'); branch(-20, 40, 1, t); branch(W + 20, 10, -1, t + 2); drift(t, 45, '#f9c9d8cc', 38, 6);
  },
  t => { // 2: bamboo grove with light shafts and fireflies
    rect(grad(0, H, ['#cfe3b0', '#5f8f67', '#1b3b32', '#0a1a18']), 0, 0, W, H);
    for (let i = 0; i < 5; i++) { c.globalAlpha = .06 + .03 * Math.sin(t * .5 + i); poly('#ffffe0', [[250 + i * 190, 0], [320 + i * 190, 0], [120 + i * 190, H], [-40 + i * 190, H]]); c.globalAlpha = 1; }
    for (let layer = 0; layer < 3; layer++) for (let i = 0; i < 17; i++) {
      const x = i * 80 + seed(i, layer + 2) * 50 - 30, w = 7 + layer * 8; if (layer === 2 && x > 190 && x < 1060) continue;
      const sway = Math.sin(t * .6 + i + layer) * (4 + layer * 4), col = ['#4d7d5c99', '#27543f', '#0e2a22'][layer];
      poly(col, [[x, H], [x + sway, 0], [x + sway + w, 0], [x + w, H]]);
      for (let k = 1; k < 8; k++) { const y = k * 100 + seed(i, k) * 40 - 40, xx = x + sway * (1 - y / H); rect('#08181488', xx - 2, y, w + 4, 4);
        if ((i + k) % 3 === 0) for (let l = 0; l < 4; l++) poly(col, [[xx + w, y], [xx + w + 62, y - 24 + l * 14 + Math.sin(t + l) * 3], [xx + w + 28, y + 2 + l * 5]]); }
    }
    rect(grad(600, H, ['#1d3329', '#08120f']), 0, 610, W, 110); mist(600, t, .09);
    for (let i = 0; i < 35; i++) { const x = seed(i) * W + Math.sin(t * .7 + i) * 40, y = 150 + seed(i, 2) * 500 + Math.cos(t * .9 + i) * 26; c.globalAlpha = .5 + .5 * Math.sin(t * 2 + i * 3); glow(x, y, 12, '#eaff8a'); c.globalAlpha = 1; }
  },
  t => { // 3: floating torii at sunset
    rect(grad(0, 440, ['#1d1a45', '#6b2f66', '#e0645a', '#ffb36b']), 0, 0, W, 450);
    glow(640, 400, 420, '#ffcc7a99'); disc('#ffe3a8', 640, 390, 95); ridge(430, 80, '#4a2850', 4); birds(t, '#21102a');
    rect(grad(440, H, ['#c25a5c', '#5b2b58', '#140d2b']), 0, 440, W, 280);
    torii(640, 480, 1.15, '#7d1c24');
    c.save(); c.translate(0, 1010); c.scale(1, -1); c.globalAlpha = .28; torii(640, 480, 1.15, '#8d2028'); c.restore(); c.globalAlpha = 1;
    water(445, t, '#ffd49a33');
    for (let i = 0; i < 7; i++) { const x = (seed(i) * W + t * 9) % W, y = 530 + seed(i, 2) * 150 + Math.sin(t + i) * 4; glow(x, y, 34, '#ffb45c99'); rect('#ffdfa0', x - 6, y - 8, 12, 15); }
    drift(t, 30, '#ff9a5acc', 30, 5);
  },
  t => { // 4: rainy lantern street
    rect(grad(0, H, ['#050814', '#1c1b3d', '#3b2346']), 0, 0, W, H); glow(1080, 100, 140, '#b9c8ff44'); disc('#dfe6ff', 1080, 100, 34);
    for (let i = 0, x = 0; x < W; i++) { const w = 120 + seed(i) * 90, h = 230 + seed(i, 2) * 230;
      rect(i % 2 ? '#100d20' : '#17122b', x, 570 - h, w - 5, h);
      poly('#090713', [[x - 18, 578 - h], [x + 14, 545 - h], [x + w - 20, 545 - h], [x + w + 12, 578 - h]]);
      for (let y = 600 - h, r = 0; y < 520; y += 48, r++) for (let k = x + 16, q = 0; k < x + w - 40; k += 38, q++) if (seed(i * 7 + r, q) > .55) { rect('#ffb96b', k, y, 24, 28); rect('#17122b', k + 11, y, 2, 28); rect('#17122b', k, y + 13, 24, 2); }
      x += w; }
    rect(grad(570, H, ['#1a1330', '#07060e']), 0, 570, W, 150);
    for (let i = 0; i < 26; i++) rect(`rgba(${i % 3 ? '255,150,90' : '110,200,255'},.16)`, seed(i) * W + Math.sin(t * 2 + i) * 4, 580, 8 + seed(i, 2) * 14, 40 + seed(i, 3) * 90);
    c.strokeStyle = '#05040a'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 110); c.quadraticCurveTo(640, 210, W, 110); c.stroke();
    for (let i = 0; i < 9; i++) { const x = 80 + i * 140, y = 114 + 48 * (1 - ((x - 640) / 640) ** 2), s = Math.sin(t * 1.4 + i) * 5;
      glow(x + s, y + 36, 80, '#ff6a3d66'); c.fillStyle = '#c92f35'; c.beginPath(); c.ellipse(x + s, y + 36, 25, 33, 0, 0, 7); c.fill();
      for (let k = -2; k < 3; k++) rect('#ff9a7055', x + s - 22, y + 36 + k * 10, 44, 2); rect('#0b0810', x + s - 14, y, 28, 7); rect('#0b0810', x + s - 14, y + 67, 28, 7); }
    c.strokeStyle = '#b8c8ff55'; c.lineWidth = 1; c.beginPath();
    for (let i = 0; i < 170; i++) { const x = seed(i) * 1400 - 60, y = (seed(i, 2) * H + t * 620) % H; c.moveTo(x, y); c.lineTo(x - 4, y + 17); } c.stroke();
  },
  t => { // 5: Fuji, lake and fireworks
    rect(grad(0, 520, ['#050a24', '#1b2255', '#5c3a72', '#c46a7c']), 0, 0, W, H);
    for (let i = 0; i < 120; i++) { c.globalAlpha = .4 + .6 * Math.abs(Math.sin(t + i)); disc('#fff', seed(i) * W, seed(i, 2) * 300, 1.2); } c.globalAlpha = 1;
    for (let n = 0; n < 4; n++) { const q = (t * .32 + n * .27) % 1, round = Math.floor(t * .32 + n * .27), x = 120 + seed(n, round) * 1040, y = 100 + seed(n + 4, round) * 150, col = ['#ffd27a', '#ff7aa8', '#8fe3ff', '#c9a0ff'][n];
      c.globalAlpha = 1 - q; glow(x, y, 160 * q + 20, col + '55');
      for (let i = 0; i < 46; i++) { const a = i / 46 * 6.283, r = Math.sqrt(q) * (i % 2 ? 130 : 85); disc(col, x + Math.cos(a) * r, y + Math.sin(a) * r + q * q * 55, 2.6); } c.globalAlpha = 1; }
    poly('#232a5c', [[190, 520], [560, 190], [595, 172], [690, 172], [725, 190], [1110, 520]]);
    poly('#e6e9fb', [[560, 190], [595, 172], [690, 172], [725, 190], [792, 248], [745, 232], [712, 275], [670, 225], [628, 282], [588, 232], [540, 262], [497, 246]]);
    mist(500, t, .12); rect(grad(520, H, ['#31295c', '#0a0d22']), 0, 520, W, 200); c.globalAlpha = .2; poly('#8d93c9', [[190, 520], [640, 720], [1110, 520]]); c.globalAlpha = 1; water(525, t, '#ffc3d133');
    branch(-30, 560, 1, t); branch(W + 30, 540, -1, t + 1);
  }
];

// The player, seen from behind: an adult silhouette with headphones and rim light
function figure(x, y, s, tint, desk) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const body = () => { c.beginPath(); c.moveTo(-105, 130); c.bezierCurveTo(-100, 15, -65, -5, -25, -18); c.lineTo(-20, -40); c.lineTo(20, -40); c.lineTo(25, -18); c.bezierCurveTo(65, -5, 100, 15, 105, 130); c.closePath(); };
  if (desk) { glow(0, 20, 190, '#9fd8ff33'); rect('#bfe6ff', -74, 18, 148, 82); rect('#17202f', -69, 23, 138, 72); for (let i = 0; i < 5; i++) rect('#8fd0ff99', -58, 33 + i * 12, 55 + seed(i) * 55, 4); }
  c.shadowColor = tint; c.shadowBlur = 16; c.fillStyle = '#100c18'; body(); c.fill(); c.strokeStyle = tint; c.lineWidth = 2; c.stroke();
  disc('#0c0912', 0, -70, 42); c.shadowBlur = 0; c.strokeStyle = tint; c.lineWidth = 3; c.beginPath(); c.arc(0, -70, 43, 3.5, 5.9); c.stroke();
  c.strokeStyle = '#c9a15b'; c.lineWidth = 8; c.beginPath(); c.arc(0, -72, 49, 3.14, 6.28); c.stroke(); rect('#c9a15b', -56, -82, 15, 34); rect('#c9a15b', 41, -82, 15, 34);
  if (desk) { rect('#2a1a18', -250, 120, 500, 16); rect('#c9a15b', -250, 120, 500, 2); }
  c.restore();
}

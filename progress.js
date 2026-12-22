// DAILY PROGRESS + FOCUS FARM. Everything is derived from each day's best score per level.
const KEY = 'focusUnderFire.days';
let days = {}; try { days = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const sum = a => a.reduce((x, y) => x + y, 0);
const rateOf = k => { const v = Object.values(days[k] || {}); return v.length ? Math.round(sum(v) / v.length) : 0; };
// Points: best score of each level per day, +50 for a day whose total beats the previous recorded day.
function farmPoints() {
  const keys = Object.keys(days).sort();
  return sum(keys.map((k, i) => sum(Object.values(days[k])) + (i && sum(Object.values(days[k])) > sum(Object.values(days[keys[i - 1]])) ? 50 : 0)));
}
function record(level, score) {
  const before = farmPoints(), d = days[dayKey()] || (days[dayKey()] = {});
  d[level] = Math.max(d[level] || 0, score);
  try { localStorage.setItem(KEY, JSON.stringify(days)); } catch (e) {}
  return farmPoints() - before;
}
function dayStreak() {
  const d = new Date(); let n = 0;
  if (!days[dayKey(d)]) d.setDate(d.getDate() - 1);
  while (days[dayKey(d)]) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
const FARM = [[0, 'Bare soil'], [50, 'First sprouts'], [150, 'Rice rows'], [300, 'Fence'], [500, 'Sakura tree'], [800, 'Farmhouse'], [1200, 'Chickens'], [1800, 'Koi pond'], [2500, 'Windmill']];
const nextUnlock = p => FARM.find(f => f[0] > p);

function box(color, x, y, w, h) { c.fillStyle = color; c.fillRect(x, y, w, h); }
function dot(color, x, y, r) { c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
function tri(color, x, y, w, h) { c.fillStyle = color; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w / 2, y - h); c.lineTo(x + w, y); c.fill(); }
function drawFarm(x, y, p) {   // 480 x 330
  const has = i => p >= FARM[i][0];
  box('#20385c', x, y, 480, 150); box('#4f7a3a', x, y + 150, 480, 180); dot('#ffe9a8', x + 420, y + 45, 22);
  box('#6b4a2f', x + 30, y + 205, 250, 105);
  for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) {
    const px = x + 48 + i * 27, py = y + 228 + r * 24;
    box('#4d331f', px - 10, py, 20, 4);
    if (has(1) && (has(2) || r === 3)) { const h = has(2) ? 16 : 8, s = Math.sin(t * 2 + i + r) * 2; tri(has(2) ? '#c9d65a' : '#8fe070', px - 6 + s, py, 12, h); }
  }
  if (has(3)) { box('#c9a06a', x + 16, y + 192, 280, 5); for (let i = 0; i < 11; i++) box('#c9a06a', x + 16 + i * 27.5, y + 182, 6, 24); }
  if (has(4)) { box('#5a3b2e', x + 62, y + 105, 14, 70); [[69, 92, 34], [42, 112, 24], [98, 110, 26]].forEach(a => dot('#f3a9bd', x + a[0], y + a[1], a[2])); }
  if (has(5)) { box('#e9dcc3', x + 160, y + 105, 100, 70); tri('#9c3b36', x + 145, y + 107, 130, 52); box('#5a3b2e', x + 198, y + 135, 24, 40); }
  if (has(6)) [320, 355].forEach((cx, i) => { const b = Math.abs(Math.sin(t * 4 + i * 2)) * 4; dot('#fff', x + cx, y + 195 - b, 11); dot('#fff', x + cx + 9, y + 185 - b, 6); tri('#ffb03a', x + cx + 13, y + 188 - b, 7, 5); });
  if (has(7)) { c.fillStyle = '#4aa3c7'; c.beginPath(); c.ellipse(x + 385, y + 265, 70, 34, 0, 0, 7); c.fill(); [0, 3].forEach(o => dot('#ff8c42', x + 385 + Math.cos(t + o) * 40, y + 265 + Math.sin(t + o) * 16, 6)); }
  if (has(8)) { tri('#d8cbb0', x + 350, y + 170, 50, 90); c.strokeStyle = '#fff'; c.lineWidth = 6; c.beginPath(); for (let i = 0; i < 4; i++) { const a = t + i * Math.PI / 2; c.moveTo(x + 375, y + 90); c.lineTo(x + 375 + Math.cos(a) * 45, y + 90 + Math.sin(a) * 45); } c.stroke(); }
}
function drawProgress() {
  const p = farmPoints(), next = nextUnlock(p), today = dayKey();
  panel(60, 30, 1160, 660);
  text('DAILY PROGRESS & FOCUS FARM', 640, 72, 34, '#fff', 'center', true);
  text(`Today's focus rate: ${days[today] ? rateOf(today) + '/100' : 'not played yet'}`, 110, 135, 27, GOLD, 'left');
  text(`Day streak: ${dayStreak()}   ·   Levels today: ${Object.keys(days[today] || {}).length}/5`, 110, 175, 20, '#f6f1e7', 'left');
  text('Last 7 days', 110, 225, 20, '#f3a9bd', 'left');
  for (let i = 0; i < 7; i++) {
    const d = new Date(); d.setDate(d.getDate() - 6 + i);
    const k = dayKey(d), r = rateOf(k), x = 110 + i * 70, h = r * 2.4;
    box('#ffffff14', x, 260, 44, 240);
    if (days[k]) { box(rating(r)[2], x, 500 - h, 44, h); text(String(r), x + 22, 485 - h, 17); }
    text(`${d.getDate()}/${d.getMonth() + 1}`, x + 22, 522, 16, '#ccc');
  }
  drawFarm(680, 125, p);
  text(`${p} focus points`, 920, 485, 27, GOLD);
  text(next ? `Next: ${next[1]} in ${next[0] - p} points` : 'Your farm is fully grown', 920, 520, 20);
  meter(720, 540, 400, next ? p / next[0] * 100 : 100, GOOD);
  text('Each day, your best score per level becomes points. Beat your last day’s total for +50.', 640, 582, 18, '#ccc');
  button(0, 'Back to menu', 490, 610, 300, toMenu);
}

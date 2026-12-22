// FOCUS UNDER FIRE: five levels, five ways attention gets attacked
const cv = document.getElementById('game'), ctx = cv.getContext('2d');
c = ctx;
const DIRS = ['ArrowLeft', 'ArrowUp', 'ArrowDown', 'ArrowRight'];
const SYM = { ArrowLeft:'←', ArrowUp:'↑', ArrowDown:'↓', ArrowRight:'→' };
const GOLD = '#e8c47a', GOOD = '#7ee2a8', WARN = '#ffc857', BAD = '#ff6b6b';
const rnd = n => Math.random() * n | 0;
const clamp = v => Math.max(0, Math.min(100, v));

const LEVELS = [
  { kanji:'朝', name:'Sakura Dawn', act:'Deep Work', skill:'Sustained attention', time:20, goal:18,
    how:['GOAL  Write your assignment: press 18 correct arrows.','CONTROLS  Press the arrow shown in gold, in order.','WATCH OUT  Halfway, your phone rings. Press → to decline it.','PENALTY  A wrong key costs focus and breaks your streak.','STREAK  Every 5 correct in a row restores 5 focus.'],
    tips:['Silence your phone and leave it in another room before you start.','Work in 25 minute blocks with one written goal per block.','Tell family or friends when you will be free for calls.'] },
  { kanji:'竹', name:'Bamboo Grove', act:'Prioritise', skill:'Decision making', time:22, goal:8,
    how:['GOAL  Sort 8 notifications correctly.','←  DISMISS time wasters (reels, games, sales, memes)','↓  LATER for things that can wait (library, plans)','→  ANSWER what truly matters (family, professor, teammate)','WATCH OUT  Halfway, they arrive faster.'],
    tips:['Ask: will something go wrong if this waits one hour?','Allow calls only from a short list of important people.','Check messages at fixed times, not every time they arrive.'] },
  { kanji:'鳥居', name:'Torii at Sunset', act:'Resist Temptation', skill:'Impulse control', time:22, goal:7,
    how:['GOAL  Collect 7 golden NOTES.','CONTROLS  ← → move between the five paths.','AVOID  Red circles: CHAT, REEL, GAME, SALE.','POWER  ↑ clears every distraction once.','WATCH OUT  Halfway, a distraction storm begins.'],
    tips:['Remove social apps from your home screen.','Use app timers or a website blocker while studying.','When an urge comes, wait ten seconds before acting.'] },
  { kanji:'灯', name:'Lantern Rain', act:'Working Memory', skill:'Memory under noise', time:28, goal:3,
    how:['GOAL  Recall 3 arrow sequences, each longer than the last.','WATCH  Arrows appear one at a time. Do not press yet.','REPEAT  Enter the same order when you see YOUR TURN.','WATCH OUT  A fake notification tries to steal your eyes.','PENALTY  A mistake replays the sequence.'],
    tips:['Close pop-ups before reading anything you must remember.','After studying a page, close it and recall three points.','Break long material into groups of three or four.'] },
  { kanji:'富士', name:'Fuji Night', act:'Stay Composed', skill:'Calm under pressure', time:22, goal:100,
    how:['GOAL  Upload your work to 100% before the deadline.','CONTROLS  Tap ← → to keep the marker inside the green zone.','UPLOAD  It only progresses while you are in the green.','POWER  ↓ takes one deep breath and centres you.','WATCH OUT  Halfway, an URGENT pop-up pushes you off balance.'],
    tips:['Finish a draft one day early, so the last hour is only checking.','Try box breathing: in 4, hold 4, out 4, hold 4.','Write the next single step on paper when you feel rushed.'] }
];
const CARDS = [
  ['REELS', '“Just one more video…”', 'ArrowLeft'], ['GAME', '“One quick match?”', 'ArrowLeft'], ['SHOP', '“80% off ends tonight!”', 'ArrowLeft'], ['GROUP', '“99+ new memes”', 'ArrowLeft'],
  ['LIBRARY', '“Book due next week.”', 'ArrowDown'], ['FRIEND', '“Free this weekend?”', 'ArrowDown'], ['COUSIN', '“Call when you have time.”', 'ArrowDown'],
  ['MOM', '“Are you okay? Please reply.”', 'ArrowRight'], ['PROFESSOR', '“Submission format changed.”', 'ArrowRight'], ['TEAMMATE', '“The project file is broken!”', 'ArrowRight']
];

let mode = 'title', L = 0, S, journey = true, results = [], attempts = [0,0,0,0,0], sel = 0, hot = [], t = 0;
let focus = 100, pops = [], flash = 0, flashColor = BAD;

// ---------- LEVEL LOGIC ----------
function load() {
  focus = 100; pops = []; flash = 0; attempts[L]++;
  S = { time:LEVELS[L].time, done:0, hits:0, miss:0, streak:0, best:0, lost:0, stun:0, msg:'', msgT:0, twist:false };
  if (L === 0) Object.assign(S, { q:Array.from({ length:6 }, () => DIRS[rnd(4)]), call:0 });
  if (L === 1) nextCard();
  if (L === 2) Object.assign(S, { x:2, falls:[], spawn:0, mute:1, count:0 });
  if (L === 3) newSeq();
  if (L === 4) Object.assign(S, { pos:0, vel:.15, breath:1, inT:0 });
}
function pop(text, color, x = 640, y = 260, size = 34) { pops.push({ text, color, x, y, size, age:0 }); }
function say(m, time = 1.6) { S.msg = m; S.msgT = time; }
function good(n = 1) {
  S.done += n; S.hits++; S.streak++; S.best = Math.max(S.best, S.streak);
  focus = clamp(focus + 1); sfx(520 + Math.min(S.streak, 12) * 45);
  pop('+1', GOOD, 560 + rnd(160), 300);
  if (S.streak % (L === 0 ? 5 : 3) === 0) { focus = clamp(focus + 5); flash = .35; flashColor = GOLD; pop(`STREAK ×${S.streak}   +5 FOCUS`, GOLD, 640, 200, 44); sfx(1320, .5, .08); }
}
function bad(m, cost = 8, lost = 1) {
  S.miss++; S.streak = 0; S.lost += lost; focus = clamp(focus - cost);
  say(m); flash = .5; flashColor = BAD; pop(`−${cost} FOCUS`, BAD, 640, 300, 42); sfx(110, .3, .12, 'sawtooth');
}
function nextCard() { let x; do x = CARDS[rnd(CARDS.length)]; while (x === S.card); S.card = x; S.cardT = S.twist ? 2.6 : 3.8; }
function newSeq() { S.seq = Array.from({ length:3 + S.done }, () => DIRS[rnd(4)]); S.i = 0; S.show = 0; }
const watching = () => S.show < S.seq.length * .65 + .3;

function act(k) {
  if (S.stun > 0) return;
  if (L === 0) {
    if (S.call > 0) { S.call = 0; if (k === 'ArrowRight') { pop('CALL DECLINED', GOOD); S.hits++; sfx(700); } else { S.stun = 2; bad('You answered. Two seconds gone.', 12, 2); } return; }
    if (k !== S.q[0]) return bad('Wrong key. Slow down and look.', 5, .5);
    S.q.shift(); S.q.push(DIRS[rnd(4)]); good();
  } else if (L === 1) {
    if (k === 'ArrowUp') return;
    if (k === S.card[2]) good(); else bad('Wrong priority.', 8);
    nextCard();
  } else if (L === 2) {
    if (k === 'ArrowLeft') S.x = Math.max(0, S.x - 1);
    if (k === 'ArrowRight') S.x = Math.min(4, S.x + 1);
    if (k === 'ArrowUp' && S.mute) { S.mute = 0; S.falls = S.falls.filter(f => f.kind === 'NOTE'); flash = .4; flashColor = '#8fd0ff'; pop('SILENCE', '#8fd0ff'); sfx(400, .8); }
  } else if (L === 3) {
    if (watching()) return;
    if (k !== S.seq[S.i]) { bad('Lost the thread. Watch again.', 9, 2); S.i = 0; S.show = 0; return; }
    S.i++; sfx(400 + S.i * 90);
    if (S.i === S.seq.length) { good(); pop('RECALLED', GOOD, 640, 240); if (S.done < 3) newSeq(); }
  } else {
    if (k === 'ArrowLeft') S.vel -= .28;
    if (k === 'ArrowRight') S.vel += .28;
    if (k === 'ArrowDown' && S.breath) { S.breath = 0; S.pos = 0; S.vel = 0; pop('BREATHE', '#8fd0ff'); sfx(300, 1.2); }
  }
}

function update(dt) {
  if (mode !== 'play') return;
  const d = LEVELS[L], before = Math.ceil(S.time);
  S.time -= dt; S.msgT -= dt; S.stun -= dt;
  if (S.time <= 5 && Math.ceil(S.time) !== before && S.time > 0) { sfx(880, .08); pop(String(Math.ceil(S.time)), BAD, 640, 170, 70); }
  const half = S.done >= d.goal / 2;
  if (half && !S.twist && L !== 3) {
    S.twist = true;
    if (L === 0) { S.call = 3; sfx(900, .6); }
    if (L === 1) pop('TWIST: FASTER', WARN);
    if (L === 2) pop('TWIST: DISTRACTION STORM', WARN);
    if (L === 4) { S.vel += S.pos < 0 ? -.45 : .45; say('“URGENT!!”  It is only a pop-up. Steady.', 2.5); sfx(900, .3); }
  }
  if (L === 0) {
    if (S.call > 0 && (S.call -= dt) <= 0) { S.stun = 2; bad('The ringing broke your focus.', 12, 2); }
  } else if (L === 1) {
    if ((S.cardT -= dt) <= 0) { bad('Too slow. It kept buzzing.', 8); nextCard(); }
  } else if (L === 2) {
    if ((S.spawn -= dt) <= 0) {
      S.spawn = S.twist ? .42 : .58; S.count++;
      const note = S.count % 2 === 0;
      S.falls.push({ lane: note && S.count % 4 === 0 ? S.x : rnd(5), y:120, kind: note ? 'NOTE' : ['CHAT', 'REEL', 'GAME', 'SALE'][rnd(4)] });
    }
    for (const f of S.falls) {
      f.y += dt * (S.twist ? 390 : 310);
      if (!f.hit && f.y > 540 && f.y < 640 && f.lane === S.x) { f.hit = true; f.kind === 'NOTE' ? good() : bad(`${f.kind} pulled you in.`, 8); }
    }
    S.falls = S.falls.filter(f => !f.hit && f.y < 760);
  } else if (L === 3) {
    S.show += dt;
  } else {
    S.vel += (S.pos >= 0 ? .22 : -.22) * dt + (Math.random() - .5) * 1.4 * dt;
    S.vel *= 1 - dt * .5; S.pos += S.vel * dt;
    if (Math.abs(S.pos) > 1) { S.pos = Math.sign(S.pos); S.vel = 0; }
    if (Math.abs(S.pos) < .4) {
      S.done = Math.min(100, S.done + dt * 11); S.inT += dt;
      if (S.inT > 3) { S.inT = 0; S.streak += 3; S.hits += 3; S.best = Math.max(S.best, S.streak); focus = clamp(focus + 5); pop(`CALM STREAK ${S.streak}s   +5`, GOLD, 640, 200, 40); sfx(1320, .5); }
    } else {
      if (S.inT > 0) { S.miss++; S.streak = 0; flash = .25; flashColor = BAD; }
      S.inT = 0; S.lost += dt; focus = clamp(focus - dt * 7);
    }
  }
  if (S.done >= d.goal) finish(true);
  else if (S.time <= 0 || focus <= 0) finish(false);
}

function finish(won) {
  const d = LEVELS[L], tries = S.hits + S.miss;
  const progress = Math.min(1, S.done / d.goal), accuracy = tries ? S.hits / tries : 0;
  const speed = won ? Math.min(1, S.time / d.time * 2.5) : 0;
  const score = Math.round(progress * 30 + accuracy * 35 + focus * .2 + speed * 15);
  results[L] = { won, score:won ? score : Math.min(score, 49), accuracy:Math.round(accuracy * 100), best:S.best, focus:Math.round(focus), used:Math.round(d.time - Math.max(0, S.time)), lost:Math.round(S.lost) };
  results[L].earned = record(L, results[L].score);
  mode = 'result'; sel = 0; pops = []; flash = .5; flashColor = won ? GOOD : BAD;
  (won ? [523, 659, 784] : [300, 220]).forEach((f, i) => setTimeout(() => sfx(f, .6, .1), i * 140));
}
const rating = s => s >= 75 ? ['STRONG', 'Focus and maintain the same.', GOOD] : s >= 50 ? ['MODERATE', 'Keep trying.', WARN] : ['POOR', 'Weak area. Work hard on this.', BAD];

// ---------- DRAW HELPERS ----------
function text(str, x, y, size = 24, color = '#f6f1e7', align = 'center', bold = false) {
  c.font = `${bold ? 'bold ' : ''}${size}px Georgia, "Noto Serif JP", "Yu Mincho", serif`; c.textAlign = align; c.textBaseline = 'middle';
  c.shadowColor = '#000c'; c.shadowBlur = 8; c.fillStyle = color; c.fillText(str, x, y); c.shadowBlur = 0;
}
function panel(x, y, w, h, edge = '#e8c47a88', fill = '#0d0a17d9') {
  c.fillStyle = fill; c.strokeStyle = edge; c.lineWidth = 1.5; c.beginPath(); c.roundRect(x, y, w, h, 14); c.fill(); c.stroke();
}
function meter(x, y, w, v, color) { panel(x, y, w, 14, '#ffffff33', '#0008'); c.fillStyle = color; c.beginPath(); c.roundRect(x, y, Math.max(0, w * clamp(v) / 100), 14, 7); c.fill(); }
function button(i, label, x, y, w, run, sub) {
  const on = i === sel;
  panel(x, y, w, 56, on ? GOLD : '#ffffff33', on ? '#4a3560ee' : '#141022d0');
  text(label, x + (sub ? 24 : w / 2), y + 29, 25, on ? '#fff' : '#d8d0e0', sub ? 'left' : 'center');
  if (sub) text(sub, x + w - 24, y + 29, 18, GOLD, 'right');
  hot.push({ x, y, w, h:56, i, run });
}

// ---------- SCREENS ----------
function drawMenu() {
  text('FOCUS UNDER FIRE', 640, 78, 62, '#fff', 'center', true); text('One task. A hundred distractions.', 640, 128, 24, GOLD);
  button(0, '▶  Begin the full journey', 310, 166, 660, () => startLevel(0, true), '5 levels');
  LEVELS.forEach((d, i) => button(i + 1, `${i + 1}.  ${d.name} · ${d.act}`, 310, 234 + i * 68, 660, () => startLevel(i, false), results[i] ? `${results[i].score}/100` : d.kanji));
  button(6, 'Progress & farm', 310, 582, 320, () => { mode = 'progress'; sel = 0; });
  button(7, 'Exit', 650, 582, 320, quit);
  text('↑ ↓ choose · Enter select · F full screen · M music · Esc menu', 640, 674, 18, '#e8e0ee');
}
function drawIntro() {
  const d = LEVELS[L];
  panel(190, 70, 900, 580);
  text(`LEVEL ${L + 1} OF 5`, 640, 108, 18, GOLD); text(`${d.kanji}  ${d.name}`, 640, 156, 46, '#fff', 'center', true); text(`${d.act} · ${d.skill}`, 640, 202, 22, '#f3a9bd');
  d.how.forEach((l, i) => text(l, 250, 270 + i * 46, 23, '#f6f1e7', 'left'));
  text(`Time limit ${d.time} seconds   ·   Starting focus 100`, 640, 512, 20, GOLD);
  button(0, 'Start level', 490, 560, 300, () => { mode = 'play'; });
}
function drawPlay() {
  const d = LEVELS[L], tint = focus > 60 ? '#8fd0ff' : focus > 30 ? WARN : BAD;
  if (L === 0) {
    figure(640, 450, 1.35, tint, true);
    panel(340, 630, 600, 78);
    if (S.call > 0) text('INCOMING CALL   ·   press → to decline', 640, 670, 28, WARN);
    else S.q.forEach((k, i) => text(SYM[k], 400 + i * 96, 668, i ? 40 : 62, i ? '#ddd' : GOLD));
  } else if (L === 1) {
    figure(640, 400, 1.1, tint, true);
    panel(360, 570, 560, 104, GOLD);
    text(S.card[0], 640, 595, 18, GOLD); text(S.card[1], 640, 628, 28); meter(400, 650, 480, S.cardT / (S.twist ? 2.6 : 3.8) * 100, '#f3a9bd');
    [['←  DISMISS', 190, BAD], ['↓  LATER', 640, WARN], ['ANSWER  →', 1090, GOOD]].forEach(([s, x, col]) => { const y = x === 640 ? 696 : 622; panel(x - 100, y - 20, 200, 40, col); text(s, x, y, 22, col); });
  } else if (L === 2) {
    for (const f of S.falls) {
      const x = 240 + f.lane * 200, note = f.kind === 'NOTE';
      glow(x, f.y, 62, note ? '#ffe08acc' : '#ff5b5baa'); disc(note ? '#f3d58c' : '#7d1b2b', x, f.y, 36);
      text(f.kind, x, f.y, 19, note ? '#2a1c08' : '#fff', 'center', true);
    }
    figure(240 + S.x * 200, 640, .7, tint, false);
    text(S.mute ? '↑  Silence ready' : 'Silence used', 1150, 695, 20, S.mute ? '#8fd0ff' : '#999');
  } else if (L === 3) {
    figure(640, 450, 1.2, tint, true);
    panel(340, 624, 600, 88, GOLD);
    if (watching()) {
      const i = Math.floor(S.show / .65);
      text('WATCH', 430, 668, 24, '#8fd0ff'); if (i < S.seq.length && S.show % .65 < .5) text(SYM[S.seq[i]], 640, 668, 64, GOLD);
      if (S.show > .9 && S.show < 1.8) { panel(880, 230, 320, 74, '#fff', '#f8f5fff2'); c.fillStyle = '#222'; c.font = '20px sans-serif'; c.textAlign = 'center'; c.fillText('♥  Someone liked your post', 1040, 272); }
    } else {
      text('YOUR TURN', 430, 668, 22, GOOD);
      S.seq.forEach((k, i) => text(i < S.i ? SYM[k] : '•', 660 + (i - (S.seq.length - 1) / 2) * 60, 668, 44));
    }
  } else {
    const inside = Math.abs(S.pos) < .4;
    figure(640 + (inside ? 0 : Math.sin(t * 40) * 4), 440, 1.15, tint, true);
    panel(240, 600, 800, 108, inside ? GOOD : BAD);
    c.fillStyle = '#8d2b45'; c.fillRect(280, 650, 720, 30); c.fillStyle = '#2f9e6e'; c.fillRect(496, 650, 288, 30);
    const x = 640 + S.pos * 355; glow(x, 665, 40, '#ffffffcc'); disc('#fff', x, 665, 14);
    text(`Uploading ${Math.floor(S.done)}%${S.breath ? '     ↓ breathe' : ''}`, 640, 625, 22);
  }
  drawHud(d, tint);
  if (S.msgT > 0) { panel(290, 136, 700, 48, '#ffffff33'); text(S.msg, 640, 161, 24, WARN); }
}
function drawHud(d, tint) {
  panel(20, 16, 1240, 104);
  text(`${d.kanji}  ${d.name}`, 44, 48, 28, '#fff', 'left', true); text(d.act, 44, 90, 20, '#f3a9bd', 'left');
  const col = focus > 60 ? GOOD : focus > 30 ? WARN : BAD;
  text(`FOCUS  ${Math.round(focus)}`, 420, 48, 24, col, 'left', true); meter(420, 78, 260, focus, col);
  text(L === 4 ? 'UPLOAD' : `GOAL  ${Math.floor(S.done)} / ${d.goal}`, 720, 48, 22, '#fff', 'left'); meter(720, 78, 220, S.done / d.goal * 100, GOLD);
  text(`STREAK ${S.streak}`, 1050, 48, 23, S.streak >= 3 ? GOLD : '#ddd', 'center', true); text(`best ${S.best}`, 1050, 86, 17, '#bbb');
  const urgent = S.time <= 5, r = urgent ? 36 + Math.sin(t * 12) * 3 : 36, tc = urgent ? BAD : S.time < d.time / 2 ? WARN : GOOD;
  disc('#0009', 1200, 68, r); c.strokeStyle = tc; c.lineWidth = 7; c.beginPath(); c.arc(1200, 68, r, -1.571, -1.571 + 6.283 * Math.max(0, S.time / d.time)); c.stroke();
  text(String(Math.max(0, Math.ceil(S.time))), 1200, 69, 30, tc, 'center', true);
}
function drawResult() {
  const r = results[L], [label, advice, col] = rating(r.score);
  panel(300, 90, 680, 540, col);
  text(r.won ? 'LEVEL COMPLETE' : 'NOT COMPLETED', 640, 140, 40, col, 'center', true);
  text(`${r.score} / 100  ·  ${label}`, 640, 196, 32, '#fff'); text(advice, 640, 236, 22, col);
  [`Accuracy ${r.accuracy}%`, `Best streak ${r.best}`, `Focus left ${r.focus}`, `Time used ${r.used}s`].forEach((s, i) => text(s, 640, 288 + i * 36, 22));
  const last = L === 4;
  text(`+${r.earned} farm points  ·  total ${farmPoints()}`, 640, 420, 18, GOLD);
  button(0, journey ? (last ? 'See full analysis' : 'Next level') : 'See analysis', 440, 436, 400, () => journey && !last ? startLevel(L + 1, true) : openReport());
  button(1, 'Retry this level', 440, 500, 400, () => startLevel(L, journey));
  button(2, 'Level menu', 440, 564, 400, toMenu);
}
const played = () => results.map((r, i) => r && { ...r, i }).filter(Boolean);
function openReport() { mode = 'report'; sel = 0; playTrack(1); }
function drawReport() {
  const list = played(), avg = Math.round(list.reduce((a, r) => a + r.score, 0) / list.length), [label, advice, col] = rating(avg);
  panel(90, 30, 1100, 660);
  text('PERFORMANCE ANALYSIS', 640, 72, 38, '#fff', 'center', true);
  text(`Overall ${avg} / 100  ·  ${label}: ${advice}`, 640, 120, 26, col);
  const X = [130, 420, 690, 800, 900, 990, 1090];
  ['Level', 'Skill', 'Score', 'Accuracy', 'Streak', 'Time', 'Verdict'].forEach((h, i) => text(h, X[i], 176, 19, GOLD, 'left'));
  list.forEach((r, n) => { const y = 222 + n * 50, v = rating(r.score); c.fillStyle = n % 2 ? '#ffffff08' : '#ffffff12'; c.fillRect(115, y - 22, 1050, 44);
    [LEVELS[r.i].name, LEVELS[r.i].skill, r.score, r.accuracy + '%', r.best, r.used + 's', v[0]].forEach((s, i) => text(String(s), X[i], y, 19, i === 6 || i === 2 ? v[2] : '#f6f1e7', 'left')); });
  const lost = list.reduce((a, r) => a + r.lost, 0), strongest = [...list].sort((a, b) => b.score - a.score)[0];
  text(`Time lost to distraction: ${lost}s   ·   Strongest skill: ${LEVELS[strongest.i].skill}`, 640, 490, 21);
  if (list.length < 5) text(`${list.length} of 5 levels measured. Play the full journey for a complete picture.`, 640, 530, 19, '#bbb');
  button(0, 'My focus plan  →', 440, 600, 400, () => { mode = 'plan'; sel = 0; });
}
function drawPlan() {
  const weak = played().sort((a, b) => a.score - b.score).slice(0, 2);
  panel(90, 30, 1100, 660);
  text('YOUR FOCUS PLAN', 640, 72, 38, '#fff', 'center', true);
  text(weak[0].score >= 75 ? 'No weak areas today. Here is how to keep these sharp.' : 'Work on these first:', 640, 118, 22, GOLD);
  weak.forEach((r, n) => { const d = LEVELS[r.i], v = rating(r.score), y = 168 + n * 182;
    text(`${d.skill}  ·  ${r.score}/100  ·  ${v[0]}`, 150, y, 27, v[2], 'left', true);
    d.tips.forEach((s, i) => text(`Step ${i + 1}.  ${s}`, 170, y + 40 + i * 34, 21, '#f6f1e7', 'left')); });
  text('Would you like to try again?', 640, 560, 27);
  button(0, 'Try again', 300, 598, 320, () => { results = []; attempts = [0,0,0,0,0]; startLevel(0, true); });
  button(1, 'Exit', 660, 598, 320, quit);
}
function drawBye() {
  panel(290, 210, 700, 300);
  text('Thank you for playing', 640, 280, 42, '#fff', 'center', true); text('Protect your attention. It is yours.', 640, 340, 26, GOLD); text('You can now close this tab.', 640, 390, 20, '#ccc');
  button(0, 'Back to menu', 490, 426, 300, toMenu);
}

// ---------- NAVIGATION ----------
function startLevel(n, full) { L = n; journey = full; if (full && n === 0) results = []; load(); mode = 'intro'; sel = 0; playTrack(n); }
function toMenu() { mode = 'menu'; sel = 0; playTrack(0); }
function quit() { mode = 'bye'; sel = 0; playTrack(-1); if (document.fullscreenElement) document.exitFullscreen(); }
function fullscreen(toggle) {
  if (!document.documentElement.requestFullscreen) return;
  if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
  else if (toggle) document.exitFullscreen();
}
function press(k) {
  startAudio();
  if (k === 'f' || k === 'F') return fullscreen(true);
  if (k === 'm' || k === 'M') return toggleMute();
  if (mode === 'title') { if (k === 'Enter') { fullscreen(); toMenu(); } return; }
  if (k === 'Escape') return toMenu();
  if (mode === 'play') { if (DIRS.includes(k)) act(k); return; }
  const n = hot.length;
  if (k === 'ArrowUp' || k === 'ArrowLeft') { sel = (sel + n - 1) % n; sfx(500, .05, .04); }
  if (k === 'ArrowDown' || k === 'ArrowRight') { sel = (sel + 1) % n; sfx(500, .05, .04); }
  if (k === 'Enter') { const b = hot.find(h => h.i === sel); if (b) { sfx(760); sel = 0; b.run(); } }
}
addEventListener('keydown', e => { if (e.key.startsWith('Arrow') || e.key === 'Enter') e.preventDefault(); if (!e.repeat) press(e.key); });
document.querySelectorAll('#pad button').forEach(b => b.onclick = () => { b.blur(); press(b.dataset.k); });
const stagePoint = e => { const s = Math.min(innerWidth / W, innerHeight / H); return { x:(e.clientX - (innerWidth - W * s) / 2) / s, y:(e.clientY - (innerHeight - H * s) / 2) / s }; };
const under = e => { const p = stagePoint(e); return mode !== 'play' && hot.find(h => p.x > h.x && p.x < h.x + h.w && p.y > h.y && p.y < h.y + h.h); };
cv.addEventListener('pointermove', e => { const h = under(e); if (h) sel = h.i; cv.style.cursor = h ? 'pointer' : 'default'; });
cv.addEventListener('click', e => { startAudio(); if (mode === 'title') return press('Enter'); const h = under(e); if (h) { sfx(760); sel = 0; h.run(); } });

// ---------- MAIN LOOP ----------
function draw(dt) {
  const ratio = window.devicePixelRatio || 1, w = Math.round(innerWidth * ratio), h = Math.round(innerHeight * ratio);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  const cover = Math.max(w / W, h / H), fit = Math.min(w / W, h / H);
  const scene = ['play', 'intro', 'result'].includes(mode) ? L : mode === 'menu' ? Math.max(0, sel - 1) % 5 : mode === 'title' ? 2 : 1;
  c.setTransform(cover, 0, 0, cover, (w - W * cover) / 2, (h - H * cover) / 2); SCENES[scene](t);
  c.setTransform(1, 0, 0, 1, 0, 0);
  const v = c.createRadialGradient(w / 2, h / 2, h * .35, w / 2, h / 2, Math.max(w, h) * .7); v.addColorStop(0, 'transparent'); v.addColorStop(1, '#000a'); c.fillStyle = v; c.fillRect(0, 0, w, h);
  if (flash > 0) { c.globalAlpha = flash * .55; c.fillStyle = flashColor; c.fillRect(0, 0, w, h); c.globalAlpha = 1; flash -= dt; }
  c.setTransform(fit, 0, 0, fit, (w - W * fit) / 2, (h - H * fit) / 2);
  hot = [];
  if (mode === 'title') { text('集中', 640, 190, 84, GOLD); text('FOCUS UNDER FIRE', 640, 310, 78, '#fff', 'center', true); text('One task. A hundred distractions. Can you stay focused?', 640, 385, 28); if (Math.sin(t * 3) > -.4) text('Press Enter or click to begin', 640, 560, 26, GOLD); }
  else if (mode === 'menu') drawMenu(); else if (mode === 'intro') drawIntro(); else if (mode === 'play') drawPlay();
  else if (mode === 'result') drawResult(); else if (mode === 'report') drawReport(); else if (mode === 'plan') drawPlan(); else if (mode === 'progress') drawProgress(); else drawBye();
  for (const p of pops) { p.age += dt; c.globalAlpha = Math.max(0, 1 - p.age); text(p.text, p.x, p.y - p.age * 60, p.size, p.color, 'center', true); c.globalAlpha = 1; }
  pops = pops.filter(p => p.age < 1);
}
let last = 0;
function loop(ms) { const dt = Math.min(.05, (ms - last) / 1000); last = ms; t = ms / 1000; update(dt); draw(dt); musicTick(); requestAnimationFrame(loop); }
requestAnimationFrame(loop);

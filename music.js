// Original, gentle background music made with the Web Audio API (one tune per screen)
let audio, master, muted = false, track = -1, nextNote = 0, step = 0;
const TRACKS = [
  { root:293.66, scale:[0,2,5,7,9], tempo:.46, wave:'triangle', tune:[0,2,3,4,3,2,1,0, 2,3,5,4,3,1,2,0] }, // dawn koto
  { root:261.63, scale:[0,1,5,7,8], tempo:.62, wave:'sine',     tune:[4,null,3,2,null,1,0,null, 2,3,null,5,4,null,2,null] }, // bamboo flute
  { root:220.00, scale:[0,2,3,7,8], tempo:.40, wave:'triangle', tune:[0,3,5,3,4,3,2,3, 1,3,6,5,4,3,2,1] }, // sunset shrine
  { root:246.94, scale:[0,3,5,7,10], tempo:.52, wave:'sine',    tune:[5,null,4,3,null,2,3,null, 1,2,null,0,null,2,1,null] }, // rainy night
  { root:329.63, scale:[0,2,4,7,9], tempo:.44, wave:'triangle', tune:[0,2,4,5,4,2,3,4, 7,5,4,2,3,1,0,null] }  // festival
];
function startAudio() {
  if (!audio && window.AudioContext) { audio = new AudioContext(); master = audio.createGain(); master.gain.value = muted ? 0 : 1; master.connect(audio.destination); }
  if (audio && audio.state === 'suspended') audio.resume();
}
function tone(freq, when, dur, vol, wave, attack = .01) {
  if (!audio) return;
  const o = audio.createOscillator(), g = audio.createGain();
  o.type = wave; o.frequency.value = freq;
  g.gain.setValueAtTime(0, when); g.gain.linearRampToValueAtTime(vol, when + attack); g.gain.exponentialRampToValueAtTime(.0001, when + dur);
  o.connect(g); g.connect(master); o.start(when); o.stop(when + dur);
}
function sfx(freq, dur = .12, vol = .08, wave = 'sine') { if (audio) tone(freq, audio.currentTime, dur, vol, wave); }
function playTrack(n) { if (n !== track) { track = n; step = 0; nextNote = 0; } }
function musicTick() {
  if (!audio || track < 0) return;
  const m = TRACKS[track], now = audio.currentTime;
  if (nextNote < now) nextNote = now + .05;
  while (nextNote < now + .4) {
    const i = m.tune[step % m.tune.length];
    const freq = d => m.root * 2 ** ((m.scale[d % 5] + 12 * Math.floor(d / 5)) / 12);
    if (i !== null) tone(freq(i), nextNote, m.tempo * 3, .05, m.wave, m.wave === 'sine' ? .12 : .008);
    if (step % 8 === 0) for (const d of [0, 2]) tone(freq(d) / 2, nextNote, m.tempo * 8, .025, 'sine', .8);
    step++; nextNote += m.tempo;
  }
}
function toggleMute() { muted = !muted; if (master) master.gain.value = muted ? 0 : 1; }

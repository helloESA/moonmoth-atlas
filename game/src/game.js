'use strict';
/* MOONMOTH ATLAS — game state, input, timer, mothlight hint, fold-the-plate,
   misprint stamps, sound and the atlas menu. Plates and painting live in
   plates.js and painter.js. */
const $ = (id) => document.getElementById(id);
const canvasA = $('plate-a'), canvasB = $('plate-b'), foldCanvas = $('fold-canvas');
const ctxA = canvasA.getContext('2d'), ctxB = canvasB.getContext('2d');
const ctxF = foldCanvas.getContext('2d');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const DIFFS = {
  cozy: { label: 'Cozy', time: 210, hints: 4, missPenalty: 3, scoreMul: 1 },
  standard: { label: 'Standard', time: 150, hints: 3, missPenalty: 5, scoreMul: 1.5 },
  master: { label: 'Master', time: 105, hints: 2, missPenalty: 8, scoreMul: 2.2 },
};
const store = {
  read() { try { return JSON.parse(localStorage.getItem('moonmoth-atlas') || '{}'); }
    catch { return {}; } },
  write(v) { try { localStorage.setItem('moonmoth-atlas', JSON.stringify(v)); } catch {} },
};
const save = Object.assign({ done: {}, best: 0, muted: false }, store.read());

const G = {
  mode: 'title', plateIndex: 0, selectedPlate: 0, menuChapter: 'all', difficulty: 'standard',
  found: new Set(), stamps: new Set(), stampBonusGiven: false,
  timeLeft: 150, hints: 3, score: 0, streak: 0, misses: 0,
  hintUntil: 0, hintDiff: -1, folding: false, paused: false,
  reticle: { side: 'a', x: 287, y: 274, shown: false },
  particles: [], ripples: [], lastTick: 0, toastTimer: 0,
};
const plate = () => PLATES[G.plateIndex];
const centres = () => plate().diffs.map((d) => diffCentre(plate(), d));

/* ---------- sound: tiny WebAudio chimes, no files ---------- */
let audio = null;
function tone(freq, dur = 0.16, type = 'sine', gain = 0.12, when = 0) {
  if (save.muted) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const t = audio.currentTime + when;
    const osc = audio.createOscillator(), g = audio.createGain();
    osc.type = type; osc.frequency.value = freq;
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g).connect(audio.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  } catch {}
}

/* Ambient score: a written note sequence (MIDI-style) synthesised live with
   WebAudio oscillators — no audio file, no network. Starts on the player's
   first interaction (browser autoplay rule) and loops under menu + play. */
let musicGain = null, musicTimer = null, musicBar = 0, musicNext = 0;
const MUSIC_CHORDS = [ // Cmaj7 · Am7 · Fmaj7 · G6 (frequencies, Hz)
  [261.63, 329.63, 392.00, 493.88],
  [220.00, 261.63, 329.63, 392.00],
  [174.61, 220.00, 261.63, 329.63],
  [196.00, 246.94, 293.66, 392.00],
];
function musicNote(freq, at, dur, gain, type = 'sine') {
  const osc = audio.createOscillator(), g = audio.createGain();
  osc.type = type; osc.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(gain, at + 0.04);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  osc.connect(g).connect(musicGain);
  osc.start(at); osc.stop(at + dur + 0.05);
}
function scheduleMusic() {
  while (musicNext < audio.currentTime + 1.2) {
    const chord = MUSIC_CHORDS[musicBar % MUSIC_CHORDS.length];
    const bar = 4.8; // seconds per chord, slow music-box pace
    chord.forEach((f) => musicNote(f / 2, musicNext, bar, 0.016, 'triangle')); // soft pad
    [0, 1, 2, 3, 2, 1, 3, 2].forEach((idx, i) => { // arpeggio, one octave up
      musicNote(chord[idx] * 2, musicNext + i * (bar / 8), 1.6, 0.035);
      musicNote(chord[idx] * 4, musicNext + i * (bar / 8), 0.9, 0.008); // music-box shimmer
    });
    musicNext += bar; musicBar += 1;
  }
}
function startMusic() {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume();
    if (musicTimer) return;
    musicGain = audio.createGain();
    musicGain.gain.value = save.muted ? 0 : 1;
    musicGain.connect(audio.destination);
    musicNext = audio.currentTime + 0.1;
    scheduleMusic();
    musicTimer = setInterval(scheduleMusic, 500);
  } catch {}
}

const sndFind = (streak) => { tone(660 + streak * 60, 0.18); tone(990 + streak * 60, 0.24, 'sine', 0.1, 0.07); };
const sndMiss = () => tone(170, 0.22, 'triangle', 0.1);
const sndStamp = () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.2, 'sine', 0.1, i * 0.08));
const sndWin = () => [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.3, 'sine', 0.11, i * 0.11));

/* ---------- rendering ---------- */
function render(t = 0) {
  const p = plate(), seed = 1000 + G.plateIndex * 777;
  drawPlate(ctxA, p, 'a', seed);
  drawPlate(ctxB, p, 'b', seed);
  const cs = centres();
  for (const i of G.found) {
    const a = propState(p, 'a', p.diffs[i][0]) || propState(p, 'b', p.diffs[i][0]);
    const b = propState(p, 'b', p.diffs[i][0]) || propState(p, 'a', p.diffs[i][0]);
    drawRing(ctxA, a.x, a.y, 34, t + i * 120, reducedMotion);
    drawRing(ctxB, b.x, b.y, 34, t + i * 120, reducedMotion);
  }
  if (G.hintDiff >= 0 && performance.now() < G.hintUntil) drawMothlight(cs[G.hintDiff], t);
  for (const r of G.ripples) drawRipple(r, t);
  drawParticles();
  if (G.reticle.shown && G.mode === 'play') drawReticle();
  if (G.folding) drawFold();
}
function drawMothlight(c, t) {
  const a = reducedMotion ? 0.8 : t / 320;
  const mx = c.x + Math.cos(a) * 74, my = c.y + Math.sin(a * 1.35) * 52;
  for (const ctx of [ctxA, ctxB]) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255,210,62,.75)'; ctx.lineWidth = 3; ctx.setLineDash([4, 9]);
    ctx.beginPath(); ctx.ellipse(c.x, c.y, 78, 56, 0, 0, 7); ctx.stroke();
    ctx.setLineDash([]);
    const glow = ctx.createRadialGradient(mx, my, 2, mx, my, 44);
    glow.addColorStop(0, 'rgba(255,233,168,.85)'); glow.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(mx, my, 44, 0, 7); ctx.fill();
    ctx.translate(mx, my); ctx.scale(0.85, 0.85);
    PROP_PAINTERS.moth(ctx, '#f2c14e');
    ctx.restore();
  }
}
function drawRipple(r, t) {
  const age = (t - r.at) / 650;
  if (age > 1) return;
  const ctx = r.side === 'a' ? ctxA : ctxB;
  ctx.save(); ctx.globalAlpha = 1 - age;
  ctx.strokeStyle = r.good ? '#ffd23e' : '#ff6b5e'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(r.x, r.y, 12 + age * 44, 0, 7); ctx.stroke();
  if (!r.good) {
    LN(ctx, r.x - 13, r.y - 13, r.x + 13, r.y + 13, '#ff6b5e', 6);
    LN(ctx, r.x + 13, r.y - 13, r.x - 13, r.y + 13, '#ff6b5e', 6);
  }
  ctx.restore();
}
function burst(x, y) {
  if (reducedMotion) return;
  for (let i = 0; i < 22; i++) {
    const a = Math.random() * Math.PI * 2, v = 1 + Math.random() * 3.4;
    G.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.2,
      life: 1, hue: ['#ffd23e', '#ff9ec7', '#aee9ec', '#fff3c4'][i % 4] });
  }
}
function drawParticles() {
  for (const ctx of [ctxA, ctxB]) {
    for (const pt of G.particles) {
      ctx.save(); ctx.globalAlpha = Math.max(0, pt.life);
      C(ctx, pt.x, pt.y, 3.4, pt.hue); ctx.restore();
    }
  }
  G.particles = G.particles.filter((pt) => pt.life > 0);
  for (const pt of G.particles) {
    pt.x += pt.vx; pt.y += pt.vy; pt.vy += 0.07; pt.life -= 0.028;
  }
}
function drawReticle() {
  const ctx = G.reticle.side === 'a' ? ctxA : ctxB;
  const { x, y } = G.reticle;
  ctx.save(); ctx.strokeStyle = '#fff3c4'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.arc(x, y, 24, 0, 7); ctx.stroke();
  LN(ctx, x - 34, y, x - 14, y, '#fff3c4', 3.4); LN(ctx, x + 14, y, x + 34, y, '#fff3c4', 3.4);
  LN(ctx, x, y - 34, x, y - 14, '#fff3c4', 3.4); LN(ctx, x, y + 14, x, y + 34, '#fff3c4', 3.4);
  ctx.restore();
}
function drawFold() {
  ctxF.clearRect(0, 0, PW, PH);
  ctxF.save();
  ctxF.beginPath(); ctxF.roundRect(0, 0, PW, PH, 10); ctxF.clip();
  ctxF.globalAlpha = 0.55;
  ctxF.drawImage(canvasB, 0, 0);
  ctxF.globalAlpha = 1;
  const seam = ctxF.createLinearGradient(PW - 90, 0, PW, 0);
  seam.addColorStop(0, 'rgba(23,15,44,0)'); seam.addColorStop(1, 'rgba(23,15,44,.55)');
  ctxF.fillStyle = seam; ctxF.fillRect(PW - 90, 0, 90, PH);
  ctxF.fillStyle = 'rgba(255,233,184,.92)';
  ctxF.font = '600 15px Fredoka, sans-serif'; ctxF.textAlign = 'center';
  ctxF.fillText('PLATE B FOLDED OVER A', PW / 2, 34);
  ctxF.restore();
}

/* ---------- HUD ---------- */
const fmtTime = (s) => `${String(Math.floor(Math.max(0, s) / 60)).padStart(2, '0')}:` +
  `${String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0')}`;
function syncHud() {
  const total = plate().diffs.length, found = G.found.size;
  $('plate-label').textContent = `Plate ${G.plateIndex + 1} of ${PLATES.length} · ${plate().name}`;
  $('pill-found').textContent = `Found ${found} / ${total}`;
  $('pill-left').textContent = `${total - found} still hiding`;
  $('pill-time').textContent = fmtTime(G.timeLeft);
  $('pill-time').classList.toggle('warn', G.mode === 'play' && G.timeLeft <= 20);
  $('pill-streak').textContent = `Streak ×${G.streak}`;
  $('pill-score').textContent = G.score.toLocaleString('en-US');
  $('hint-sub').textContent = `${G.hints} left · moth circles the area`;
  $('btn-hint').disabled = G.mode !== 'play' || G.hints <= 0;
  $('dots').textContent = PLATES.map((_, i) =>
    save.done[i] ? '●' : i === G.plateIndex ? '◐' : '○').join('');
  $('stamp-row').innerHTML = MISPRINT_TYPES.map((type) =>
    `<span class="stamp${G.stamps.has(type) ? ' on' : ''}">` +
    `${TYPE_LABEL[type]}${G.stamps.has(type) ? ' ✓' : ''}</span>`).join('');
}
function toast(msg) {
  const el = $('toast');
  el.textContent = msg; el.classList.add('show');
  clearTimeout(G.toastTimer);
  G.toastTimer = setTimeout(() => el.classList.remove('show'), 1900);
}

/* ---------- flow ---------- */
function startPlate(index, keepScore = false) {
  G.plateIndex = index;
  G.mode = 'play'; G.paused = false; G.folding = false;
  G.found = new Set(); G.stamps = new Set(); G.stampBonusGiven = false;
  G.timeLeft = DIFFS[G.difficulty].time; G.hints = DIFFS[G.difficulty].hints;
  G.streak = 0; G.misses = 0; G.hintDiff = -1; G.particles = []; G.ripples = [];
  if (!keepScore) G.score = 0;
  $('overlay').classList.add('hidden');
  $('stage').classList.remove('folding');
  syncHud(); render();
  toast(`Plate ${index + 1} — find ${plate().diffs.length} misprints`);
}
function showMenu(title, text, mainLabel, stats = '') {
  G.mode = 'menu'; G.folding = false;
  $('stage').classList.remove('folding');
  $('ov-title').textContent = title;
  $('ov-text').textContent = text;
  $('ov-stats').textContent = stats;
  G.selectedPlate = G.plateIndex;
  buildPlateGrid(mainLabel);
  $('overlay').classList.remove('hidden');
  syncHud(); render();
}
const CHAPTERS = ['First Printing', 'Misprinted Margins', 'Gilded Errors',
  'Hidden Plates', 'Moonmoth Finale'];
const ROMAN = ['I', 'II', 'III', 'IV', 'V'];
function chapterOf(i) { return Math.floor(i / 5); }
function selectPlate(i, mainLabel) {
  G.selectedPlate = Math.max(0, Math.min(PLATES.length - 1, i));
  buildPlateGrid(mainLabel);
  const btn = $('plate-grid').querySelector(`[data-plate="${G.selectedPlate}"]`);
  if (btn) btn.scrollIntoView({ block: 'nearest' });
}
function buildPlateGrid(mainLabel) {
  const chapters = Math.ceil(PLATES.length / 5);
  $('chapter-tabs').innerHTML =
    `<button type="button" data-chapter="all" class="${G.menuChapter === 'all' ? 'sel' : ''}">All plates</button>` +
    Array.from({ length: chapters }, (_, c) =>
      `<button type="button" data-chapter="${c}" class="${G.menuChapter === c ? 'sel' : ''}" ` +
      `title="${CHAPTERS[c] || ''}">Chapter ${ROMAN[c] || c + 1}</button>`).join('');
  for (const btn of $('chapter-tabs').querySelectorAll('button')) {
    btn.addEventListener('click', () => {
      G.menuChapter = btn.dataset.chapter === 'all' ? 'all' : Number(btn.dataset.chapter);
      if (G.menuChapter !== 'all' && chapterOf(G.selectedPlate) !== G.menuChapter)
        G.selectedPlate = G.menuChapter * 5;
      tone(660, 0.08, 'sine', 0.05);
      buildPlateGrid(mainLabel);
    });
  }
  const donePlates = PLATES.filter((_, i) => save.done[i]).length;
  const doneMisprints = PLATES.reduce((n, p, i) => n + (save.done[i] ? p.diffs.length : 0), 0);
  $('atlas-progress').textContent =
    `${donePlates} / ${PLATES.length} plates corrected · ${doneMisprints} / ${countMisprints()} misprints`;
  $('plate-grid').innerHTML = PLATES.map((p, i) => {
    if (G.menuChapter !== 'all' && chapterOf(i) !== G.menuChapter) return '';
    const done = save.done[i] || 0;
    const bg = p.bg ? `background-image:linear-gradient(180deg,rgba(35,20,61,.05),rgba(35,20,61,.28)),url('${p.bg}')`
      : `background-image:linear-gradient(160deg,${p.sky[0]},${p.sky[1]} 55%,${p.sky[2]})`;
    return `<button type="button" data-plate="${i}" style="${bg}" ` +
      `class="${done ? 'done' : ''} ${i === G.selectedPlate ? 'sel' : ''}" ` +
      `aria-pressed="${i === G.selectedPlate}" aria-label="Plate ${i + 1}: ${p.name}">` +
      `<span class="plate-num">${String(i + 1).padStart(2, '0')}</span>` +
      `<span class="plate-stars">${done ? '★'.repeat(done) : ''}</span>` +
      `<span class="plate-name">${p.name.replace('The ', '')}</span>` +
      `<small>${p.diffs.length} misprints${done ? ' · corrected' : ''}</small></button>`;
  }).join('');
  for (const btn of $('plate-grid').querySelectorAll('button')) {
    btn.addEventListener('click', () => { tone(740, 0.08, 'sine', 0.05);
      selectPlate(Number(btn.dataset.plate), mainLabel); });
    btn.addEventListener('dblclick', () => startPlate(Number(btn.dataset.plate)));
  }
  const sel = PLATES[G.selectedPlate], stars = save.done[G.selectedPlate] || 0;
  $('selected-plate').textContent =
    `Chapter ${ROMAN[chapterOf(G.selectedPlate)]} · ${CHAPTERS[chapterOf(G.selectedPlate)]} — ` +
    `Plate ${G.selectedPlate + 1}: ${sel.name} · ${sel.diffs.length} misprints` +
    (stars ? ` · ${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}` : ' · not corrected yet');
  $('ov-main').textContent = mainLabel && !/^(Open the atlas|Play again)$/.test(mainLabel)
    ? mainLabel : `Play Plate ${G.selectedPlate + 1} · ${sel.name.replace('The ', '')}`;
}
function plateComplete() {
  const total = plate().diffs.length;
  const timeBonus = Math.round(G.timeLeft) * 10;
  G.score += timeBonus;
  const stars = G.misses === 0 ? 3 : G.misses <= 3 ? 2 : 1;
  save.done[G.plateIndex] = Math.max(save.done[G.plateIndex] || 0, stars);
  save.best = Math.max(save.best, G.score);
  store.write(save);
  sndWin(); syncHud();
  const allDone = PLATES.every((_, i) => save.done[i]);
  const next = PLATES.findIndex((_, i) => !save.done[i]);
  if (allDone) {
    G.plateIndex = 0;
    showMenu('THE ATLAS IS WHOLE',
      `All ${PLATES.length} plates corrected, all ${countMisprints()} misprints found. ` +
      'The moonmoth folds her wings over a perfect printing.',
      'Play again', `Score ${G.score.toLocaleString('en-US')} · best ${save.best.toLocaleString('en-US')}`);
  } else {
    const doneName = plate().name;
    G.plateIndex = next;
    showMenu('PLATE CORRECTED',
      `${doneName} is true again — ${total} misprints, ${G.misses} wrong marks, ` +
      `+${timeBonus} time bonus.`,
      `Next: Plate ${next + 1}`,
      `${'★'.repeat(stars)}${'☆'.repeat(3 - stars)} · score ${G.score.toLocaleString('en-US')}`);
  }
  syncHud();
}
function timeOut() {
  sndMiss();
  showMenu('THE MOTHLIGHT FADES',
    `${plate().diffs.length - G.found.size} misprints still hide in ${plate().name}. ` +
    'The plates keep their secrets — for now.',
    'Try this plate again',
    `Found ${G.found.size} / ${plate().diffs.length} · score ${G.score.toLocaleString('en-US')}`);
}

/* ---------- marking ---------- */
function mark(side, x, y) {
  if (G.mode !== 'play' || G.paused) return;
  const cs = centres();
  let hit = -1, best = 1e9;
  cs.forEach((c, i) => {
    if (G.found.has(i)) return;
    const d = Math.hypot(x - c.x, y - c.y);
    if (d < c.r && d < best) { best = d; hit = i; }
  });
  const t = performance.now();
  if (hit < 0) {
    G.misses++; G.streak = 0;
    G.timeLeft = Math.max(0, G.timeLeft - DIFFS[G.difficulty].missPenalty);
    G.ripples.push({ side, x, y, at: t, good: false });
    sndMiss();
    toast(`No misprint there — −${DIFFS[G.difficulty].missPenalty}s`);
    syncHud();
    if (G.timeLeft <= 0) timeOut();
    return;
  }
  G.found.add(hit);
  G.streak++;
  const type = plate().diffs[hit][1];
  const gained = Math.round((300 + G.streak * 60) * DIFFS[G.difficulty].scoreMul);
  G.score += gained;
  G.ripples.push({ side, x: cs[hit].x, y: cs[hit].y, at: t, good: true });
  burst(cs[hit].x, cs[hit].y);
  sndFind(G.streak);
  const newStamp = !G.stamps.has(type);
  G.stamps.add(type);
  if (G.stamps.size === MISPRINT_TYPES.length && !G.stampBonusGiven) {
    G.stampBonusGiven = true;
    G.timeLeft += 15;
    sndStamp();
    toast('Full stamp set — +15s of mothlight');
  } else {
    toast(`${TYPE_LABEL[type]} misprint · +${gained}${newStamp ? ' · stamp collected' : ''}`);
  }
  if (G.hintDiff === hit) G.hintDiff = -1;
  syncHud();
  if (G.found.size === plate().diffs.length) setTimeout(plateComplete, reducedMotion ? 60 : 650);
}
function useHint() {
  if (G.mode !== 'play' || G.paused || G.hints <= 0) return;
  const open = plate().diffs.map((_, i) => i).filter((i) => !G.found.has(i));
  if (!open.length) return;
  G.hints--;
  G.hintDiff = open[Math.floor(Math.random() * open.length)];
  G.hintUntil = performance.now() + 3400;
  tone(880, 0.2, 'sine', 0.09); tone(1174, 0.26, 'sine', 0.08, 0.1);
  toast('The moth circles somewhere…');
  syncHud();
}
function setFold(on) {
  if (G.mode !== 'play') on = false;
  G.folding = on;
  $('stage').classList.toggle('folding', on);
  if (on) drawFold();
}

/* ---------- input ---------- */
function canvasPoint(canvas, event) {
  const r = canvas.getBoundingClientRect();
  return { x: (event.clientX - r.left) / r.width * PW,
           y: (event.clientY - r.top) / r.height * PH };
}
for (const [canvas, side] of [[canvasA, 'a'], [canvasB, 'b']]) {
  canvas.addEventListener('pointerdown', (event) => {
    const pt = canvasPoint(canvas, event);
    G.reticle = { side, x: pt.x, y: pt.y, shown: false };
    mark(side, pt.x, pt.y);
  });
}
$('btn-hint').addEventListener('click', useHint);
$('btn-menu').addEventListener('click', () => showMenu('MOONMOTH ATLAS',
  'Twenty-five painted plates, printed twice — the second printing went quietly wrong. ' +
  'Pick a plate, or open the atlas from the first page.',
  'Open the atlas',
  save.best ? `Best score ${save.best.toLocaleString('en-US')}` : ''));
for (const btn of $('difficulty').querySelectorAll('button')) {
  btn.addEventListener('click', () => {
    G.difficulty = btn.dataset.diff;
    for (const b of $('difficulty').querySelectorAll('button'))
      b.classList.toggle('sel', b === btn);
    tone(740, 0.1, 'sine', 0.07);
  });
}
function openAtlas() {
  $('title-screen').classList.add('hidden');
  startMusic();
  tone(880, 0.14, 'sine', 0.07);
  showMenu('MOONMOTH ATLAS',
    'Twenty-five painted plates were printed twice — and the second printing went quietly wrong. ' +
    'Find every misprint before the mothlight fades.', 'Open the atlas',
    save.best ? `Best score ${save.best.toLocaleString('en-US')}` : '');
}
$('title-open').addEventListener('click', openAtlas);
$('ov-main').addEventListener('click', () => {
  const keep = G.mode === 'menu' && G.score > 0 &&
    PLATES.some((_, i) => save.done[i]) && !PLATES.every((_, i) => save.done[i]);
  startPlate(G.selectedPlate, keep);
});
const foldBtn = $('btn-fold');
foldBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); setFold(true); });
addEventListener('pointerup', () => setFold(false));
foldBtn.addEventListener('pointerleave', () => setFold(false));

addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'm') { save.muted = !save.muted; store.write(save);
    if (musicGain) musicGain.gain.value = save.muted ? 0 : 1;
    toast(save.muted ? 'Sound off' : 'Sound on'); return; }
  if (G.mode === 'title') {
    if (key === 'enter' || key === ' ') { event.preventDefault(); openAtlas(); }
    return;
  }
  if (G.mode !== 'play') {
    if (key.startsWith('arrow')) {
      event.preventDefault();
      const step = key === 'arrowleft' ? -1 : key === 'arrowright' ? 1
        : key === 'arrowup' ? -5 : 5;
      G.menuChapter = 'all';
      selectPlate(G.selectedPlate + step);
    } else if (key === 'enter' || key === ' ') {
      event.preventDefault(); $('ov-main').click();
    }
    return;
  }
  const step = event.shiftKey ? 42 : 16;
  if (key.startsWith('arrow')) {
    event.preventDefault();
    G.reticle.shown = true;
    if (key === 'arrowleft') G.reticle.x -= step;
    if (key === 'arrowright') G.reticle.x += step;
    if (key === 'arrowup') G.reticle.y -= step;
    if (key === 'arrowdown') G.reticle.y += step;
    G.reticle.x = Math.max(10, Math.min(PW - 10, G.reticle.x));
    G.reticle.y = Math.max(10, Math.min(PH - 10, G.reticle.y));
  } else if (key === 'tab') {
    event.preventDefault();
    G.reticle.side = G.reticle.side === 'a' ? 'b' : 'a';
    G.reticle.shown = true;
  } else if (key === 'enter' || key === ' ') {
    event.preventDefault();
    if (G.reticle.shown) mark(G.reticle.side, G.reticle.x, G.reticle.y);
  } else if (key === 'h') useHint();
  else if (key === 'f') setFold(true);
  else if (key === 'p') {
    G.paused = !G.paused;
    toast(G.paused ? 'Paused — press P to resume' : 'Resumed');
  } else if (key === 'escape') $('btn-menu').click();
});
addEventListener('keyup', (event) => {
  if (event.key.toLowerCase() === 'f') setFold(false);
});

/* ---------- main loop ---------- */
function loop(t) {
  const dt = Math.min(0.05, (t - G.lastTick) / 1000 || 0);
  G.lastTick = t;
  if (G.mode === 'play' && !G.paused) {
    G.timeLeft -= dt;
    if (G.timeLeft <= 0) { G.timeLeft = 0; syncHud(); timeOut(); }
    else if (Math.floor(G.timeLeft) !== Math.floor(G.timeLeft + dt)) syncHud();
  }
  G.ripples = G.ripples.filter((r) => t - r.at < 700);
  render(t);
  requestAnimationFrame(loop);
}

/* ---------- screenshot staging (?shot=cover|menu|fold|complete) ---------- */
function stageShot(kind) {
  $('toast').classList.remove('show');
  if (/^plate([1-9]|1[0-9]|2[0-5])$/.test(kind)) {
    startPlate(Number(kind.slice(5)) - 1);
    G.found = new Set([0, 1, 2]);
    G.stamps = new Set([0, 1, 2].map((i) => plate().diffs[i][1]));
    G.timeLeft = 96; G.streak = 3; G.score = 6420; G.hints = 2;
    G.paused = true; $('toast').classList.remove('show'); syncHud(); render(1200); return;
  }
  if (kind === 'menu') { showMenu('MOONMOTH ATLAS',
    'Twenty-five painted plates were printed twice — and the second printing went quietly wrong. ' +
    'Find every misprint before the mothlight fades.', 'Open the atlas',
    `${PLATES.length} plates · ${countMisprints()} misprints · 6 misprint types`); return; }
  startPlate(2);
  G.found = new Set([0, 1, 2, 3]);
  G.stamps = new Set([0, 1, 2, 3].map((i) => plate().diffs[i][1]));
  G.timeLeft = 102; G.streak = 4; G.score = 12480; G.hints = 2;
  if (kind === 'fold') setFold(true);
  if (kind === 'complete') {
    startPlate(3);
    G.found = new Set(plate().diffs.map((_, i) => i).slice(0, 8));
    G.stamps = new Set(MISPRINT_TYPES);
    G.timeLeft = 64; G.streak = 8; G.score = 21340; G.hints = 1;
    G.hintDiff = 9; G.hintUntil = performance.now() + 60000;
  }
  G.paused = true; $('toast').classList.remove('show');
  syncHud(); render(1200);
}
const shot = new URLSearchParams(location.search).get('shot');
if (shot && shot !== 'title') { $('title-screen').classList.add('hidden'); stageShot(shot); }
else { G.mode = 'title'; syncHud(); render(1200); }
requestAnimationFrame(loop);

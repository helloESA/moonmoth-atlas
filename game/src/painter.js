'use strict';
/* MOONMOTH ATLAS — painterly canvas renderer. Generated plate backgrounds
   sit under code-painted props, identical on both plates except where a
   misprint bends one prop; plates without a background fall back to the
   seeded brush-stroke backdrop below. */
const PW = 574, PH = 548;
const bgCache = new Map();
function plateBackground(plate) {
  if (!plate.bg) return null;
  if (!bgCache.has(plate.bg)) {
    const img = new Image();
    img.src = plate.bg;
    bgCache.set(plate.bg, img);
  }
  const img = bgCache.get(plate.bg);
  return img.complete && img.naturalWidth ? img : null;
}

function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => Math.max(0, Math.min(255, Math.round(v + amt)));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}
let grainPattern = null;
function grain(ctx) {
  if (!grainPattern) {
    const c = document.createElement('canvas'); c.width = c.height = 140;
    const g = c.getContext('2d'); const img = g.createImageData(140, 140);
    const rnd = seeded(1234567);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = 200 + rnd() * 55;
      img.data[i] = v; img.data[i + 1] = v * 0.95; img.data[i + 2] = v * 0.8;
      img.data[i + 3] = rnd() * 46;
    }
    g.putImageData(img, 0, 0);
    grainPattern = ctx.createPattern(c, 'repeat');
  }
  ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = grainPattern;
  ctx.fillRect(0, 0, PW, PH); ctx.restore();
}
function brush(ctx, rnd, x, y, w, h, colour, alpha) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = colour;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.ellipse(x + (rnd() - 0.5) * w * 0.4, y + (rnd() - 0.5) * h * 0.5,
      w * (0.32 + rnd() * 0.22), h * (0.16 + rnd() * 0.14), (rnd() - 0.5) * 0.7, 0, 7);
    ctx.fill();
  }
  ctx.restore();
}
const E = (ctx, x, y, rx, ry, c, rot = 0) => {
  ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, 7); ctx.fill();
};
const C = (ctx, x, y, r, c) => E(ctx, x, y, r, r, c);
const R = (ctx, x, y, w, h, c, r = 4) => {
  ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
};
const TRI = (ctx, x1, y1, x2, y2, x3, y3, c) => {
  ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3); ctx.closePath(); ctx.fill();
};
const LN = (ctx, x1, y1, x2, y2, c, w = 5) => {
  ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
};
const ARC = (ctx, x, y, r, a1, a2, c, w = 5) => {
  ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x, y, r, a1, a2); ctx.stroke();
};

function drawBackdrop(ctx, plate, seed) {
  const rnd = seeded(seed);
  const sky = ctx.createLinearGradient(0, 0, 0, PH);
  sky.addColorStop(0, plate.sky[0]); sky.addColorStop(0.55, plate.sky[1]);
  sky.addColorStop(1, plate.sky[2]);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, PW, PH);
  brush(ctx, rnd, 140, 120, 380, 120, plate.sky[1], 0.22);
  brush(ctx, rnd, 440, 300, 340, 160, plate.sky[2], 0.17);
  const wet = plate.back === 'sea' || plate.back === 'deep';
  for (let i = 0; i < 46; i++) {
    const x = rnd() * PW, y = rnd() * PH * 0.72, r = 1 + rnd() * 2.6;
    if (wet) { ctx.strokeStyle = 'rgba(220,246,247,.55)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(x, y, r * 2.2, 0, 7); ctx.stroke(); }
    else if (plate.back === 'rain') LN(ctx, x, y, x - 7, y + 22, 'rgba(200,220,245,.4)', 2);
    else if (plate.back === 'station') C(ctx, x, y, r + 1.4, 'rgba(255,255,255,.8)');
    else C(ctx, x, y, r, 'rgba(255,238,194,.9)');
  }
  if (plate.back === 'volcano') {
    TRI(ctx, 330, 430, 470, 170, 574, 430, '#5e2c33');
    TRI(ctx, 430, 238, 470, 170, 512, 238, '#ff8f4a');
    brush(ctx, rnd, 470, 300, 90, 190, '#e07840', 0.5);
  }
  ctx.fillStyle = plate.ground; ctx.beginPath();
  ctx.moveTo(0, PH); ctx.lineTo(0, 440);
  ctx.quadraticCurveTo(140, 378, 280, 428);
  ctx.quadraticCurveTo(420, 372, PW, 448); ctx.lineTo(PW, PH); ctx.closePath(); ctx.fill();
  ctx.fillStyle = plate.ground2; ctx.beginPath();
  ctx.moveTo(0, PH); ctx.lineTo(0, 494);
  ctx.quadraticCurveTo(180, 448, 330, 486);
  ctx.quadraticCurveTo(470, 452, PW, 500); ctx.lineTo(PW, PH); ctx.closePath(); ctx.fill();
  brush(ctx, rnd, 150, 500, 360, 70, plate.ground, 0.4);
  brush(ctx, rnd, 450, 470, 300, 80, plate.sky[2], 0.16);
  ctx.save(); ctx.globalAlpha = 0.34; ctx.fillStyle = plate.ground2;
  for (let i = 0; i < 9; i++) { const x = 24 + i * 66 + rnd() * 22, h = 34 + rnd() * 46;
    ctx.beginPath(); ctx.ellipse(x, 452 - h / 2, 17 + rnd() * 13, h / 2, 0, 0, 7); ctx.fill(); }
  ctx.restore();
  ctx.strokeStyle = plate.ground; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 26; i++) { const x = rnd() * PW, y = 512 + rnd() * 32;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 4, y - 16, x + 11, y - 20); ctx.stroke(); }
  ctx.strokeStyle = plate.frame; ctx.globalAlpha = 0.8; ctx.lineWidth = 5;
  if (plate.back === 'dome') {
    for (const [rx, ry] of [[257, 470], [177, 400]]) {
      ctx.beginPath(); ctx.ellipse(287, 528, rx, ry, 0, Math.PI, 7); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(30, 336); ctx.quadraticCurveTo(287, 256, 544, 336); ctx.stroke();
    LN(ctx, 287, 62, 287, 528, plate.frame, 4);
  } else if (plate.back === 'station') {
    LN(ctx, 20, 250, 554, 250, plate.frame, 7); LN(ctx, 60, 250, 60, 470, plate.frame, 7);
    LN(ctx, 514, 250, 514, 470, plate.frame, 7);
    LN(ctx, 0, 522, PW, 522, '#5b4570', 6);
    for (let x = 24; x < PW; x += 48) LN(ctx, x, 512, x, 534, '#5b4570', 5);
  } else if (plate.back === 'roof' || plate.back === 'rain') {
    TRI(ctx, -10, 470, 287, 356, 584, 470, plate.ground2);
    for (let i = 0; i < 7; i++) LN(ctx, 40 + i * 82, 452 - Math.abs(i - 3) * -2, 90 + i * 82, 424, plate.frame, 3);
  } else if (wet) {
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      for (let x = 0; x <= PW; x += 14) {
        const y = 90 + i * 110 + Math.sin(x / 46 + i * 2) * 9;
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.strokeStyle = 'rgba(174,233,236,.35)'; ctx.lineWidth = 4; ctx.stroke();
    }
  } else if (plate.back === 'desert') {
    ARC(ctx, 120, 470, 150, Math.PI * 1.05, Math.PI * 1.95, '#f2c14e', 5);
    ARC(ctx, 470, 500, 170, Math.PI * 1.05, Math.PI * 1.95, '#f2c14e', 5);
  }
  ctx.globalAlpha = 1;
}

const PROP_PAINTERS = {
  moon(ctx, c) { C(ctx, 0, 0, 42, c); C(ctx, -14, -12, 8, shade(c, -28)); C(ctx, 15, 17, 6, shade(c, -28));
    ARC(ctx, 0, 0, 42, -1.2, 0.9, 'rgba(255,255,255,.75)', 5); },
  sun(ctx, c) { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4;
      LN(ctx, Math.cos(a) * 46, Math.sin(a) * 46, Math.cos(a) * 62, Math.sin(a) * 62, c, 7); }
    C(ctx, 0, 0, 40, c); C(ctx, -12, -6, 5, '#8a5a2b'); C(ctx, 13, -6, 5, '#8a5a2b');
    ARC(ctx, 0, 6, 16, 0.3, Math.PI - 0.3, '#8a5a2b', 5); },
  gear(ctx, c) { ctx.fillStyle = shade(c, -45);
    for (let i = 0; i < 8; i++) { ctx.save(); ctx.rotate(i * Math.PI / 4);
      ctx.beginPath(); ctx.roundRect(-9, -66, 18, 28, 5); ctx.fill(); ctx.restore(); }
    C(ctx, 0, 0, 52, shade(c, -45)); C(ctx, 0, 0, 41, c); C(ctx, 0, 0, 15, shade(c, -70));
    LN(ctx, 0, 0, 0, -30, '#3a2450', 6); LN(ctx, 0, 0, 22, 12, '#3a2450', 6); },
  fountain(ctx, c) { TRI(ctx, -26, 92, -16, 6, 16, 6, c); TRI(ctx, 16, 6, 26, 92, -26, 92, shade(c, -22));
    E(ctx, 0, 2, 74, 18, shade(c, 26)); E(ctx, 0, -3, 58, 13, '#7fd4d9');
    ctx.strokeStyle = '#aee9ec'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, -4); ctx.quadraticCurveTo(-18, -62, 0, -92);
    ctx.quadraticCurveTo(18, -62, 0, -4); ctx.stroke();
    C(ctx, 0, -98, 10, '#d9f6f7'); C(ctx, -30, -44, 5, '#d9f6f7'); C(ctx, 30, -44, 5, '#d9f6f7'); },
  table(ctx, c) { R(ctx, -64, -4, 128, 15, c, 6); R(ctx, -52, 11, 12, 62, shade(c, -24), 3);
    R(ctx, 40, 11, 12, 62, shade(c, -24), 3); R(ctx, -64, -4, 128, 5, shade(c, 34), 3); },
  books(ctx, c) { R(ctx, -30, -34, 19, 40, c, 3); R(ctx, -9, -44, 19, 50, '#2e7d7b', 3);
    R(ctx, 12, -28, 17, 34, '#e0a83c', 3); R(ctx, -26, -26, 11, 4, '#ffe9b8', 2);
    R(ctx, -5, -36, 11, 4, '#ffe9b8', 2); },
  bookcase(ctx, c) { R(ctx, -62, -96, 124, 192, c, 6); R(ctx, -52, -86, 104, 172, shade(c, -34), 4);
    const cols = ['#b33a48', '#2e7d7b', '#e0a83c', '#5b3a8e', '#d96f9e'];
    for (let s = 0; s < 3; s++) { for (let i = 0; i < 5; i++)
        R(ctx, -46 + i * 20, -78 + s * 56, 15, 42, cols[(i + s) % 5], 2);
      R(ctx, -52, -34 + s * 56, 104, 7, c, 3); } },
  flowers(ctx, c) { LN(ctx, -14, 66, 2, -8, '#2c5a3a', 8); LN(ctx, 16, 66, 26, 4, '#2c5a3a', 7);
    E(ctx, -34, 44, 27, 11, '#3f7d4e', -0.5); E(ctx, 36, 52, 27, 11, '#3f7d4e', 0.45);
    C(ctx, 0, -16, 18, c); C(ctx, 0, -16, 7, '#ffe9b8');
    C(ctx, -34, 16, 13, shade(c, 30)); C(ctx, -34, 16, 5, '#ffe9b8');
    C(ctx, 30, 24, 12, c); C(ctx, 30, 24, 5, '#ffe9b8'); },
  plant(ctx, c) { TRI(ctx, -26, 58, 26, 58, 17, 12, '#b35a3a'); R(ctx, -30, 2, 60, 14, '#8a4226', 5);
    for (let i = -2; i <= 2; i++) E(ctx, i * 14, -22 + Math.abs(i) * 6, 9, 27, c, i * 0.42); },
  moth(ctx, c) { E(ctx, -17, -4, 19, 11, c, -0.45); E(ctx, 17, -4, 19, 11, shade(c, 34), 0.45);
    E(ctx, -13, 12, 13, 8, shade(c, -18), 0.5); E(ctx, 13, 12, 13, 8, shade(c, 12), -0.5);
    E(ctx, 0, 2, 6, 15, '#5b3a17'); C(ctx, -19, -7, 6.5, '#5b3a17'); C(ctx, 15, -3, 3, '#5b3a17'); C(ctx, -12, 10, 3.4, '#fff3c4');
    ARC(ctx, -8, -14, 12, Math.PI, Math.PI * 1.7, '#5b3a17', 3);
    ARC(ctx, 8, -14, 12, Math.PI * 1.3, Math.PI * 2, '#5b3a17', 3); },
  butterfly(ctx, c) { E(ctx, -15, -8, 16, 11, c, -0.6); E(ctx, 15, -8, 16, 11, shade(c, 26), 0.6);
    E(ctx, -12, 10, 12, 8, shade(c, -16), 0.5); E(ctx, 12, 10, 12, 8, c, -0.5);
    E(ctx, 0, 0, 5, 15, '#3a2450'); ARC(ctx, -7, -16, 10, Math.PI, Math.PI * 1.65, '#3a2450', 3); ARC(ctx, 7, -16, 10, Math.PI * 1.35, Math.PI * 2, '#3a2450', 3); },
  teapot(ctx, c) { E(ctx, 0, 8, 30, 24, c); TRI(ctx, -28, 2, -48, -12, -30, 18, shade(c, -14));
    ARC(ctx, 30, 4, 15, -1.2, 1.2, c, 8); C(ctx, 0, -18, 7, shade(c, -46));
    ARC(ctx, -6, 0, 18, Math.PI * 0.9, Math.PI * 1.5, 'rgba(255,255,255,.65)', 5); },
  crystal(ctx, c) { TRI(ctx, 0, -52, 24, 34, -24, 34, c); TRI(ctx, 0, -52, 24, 34, 2, 34, shade(c, -34));
    TRI(ctx, -24, 34, -44, 52, -6, 52, shade(c, 22)); TRI(ctx, 24, 34, 46, 52, 8, 52, shade(c, -14));
    LN(ctx, -6, -34, 0, 22, 'rgba(255,255,255,.8)', 4); },
  cat(ctx, c) { E(ctx, 0, 22, 34, 24, c); C(ctx, -24, -8, 19, c);
    TRI(ctx, -40, -20, -34, -40, -24, -24, c); TRI(ctx, -18, -26, -8, -42, -4, -20, c);
    C(ctx, -30, -10, 3.4, '#ffcf5c'); C(ctx, -17, -10, 3.4, '#ffcf5c');
    ARC(ctx, 34, 26, 24, -0.4, 1.8, c, 9); E(ctx, -16, 44, 15, 7, shade(c, 18)); },
  can(ctx, c) { R(ctx, -26, -22, 52, 58, c, 8); TRI(ctx, -24, -8, -54, -30, -22, 14, shade(c, -18));
    C(ctx, -56, -32, 9, shade(c, -34)); ARC(ctx, 26, 2, 18, -1.3, 1.3, shade(c, -24), 7);
    R(ctx, -26, -22, 52, 10, shade(c, 30), 5); },
  starlamp(ctx, c) { LN(ctx, 0, -58, 0, -24, '#8a97a8', 4);
    ctx.fillStyle = c; ctx.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 15 : 34;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
    ctx.closePath(); ctx.fill(); C(ctx, 0, 0, 8, '#fff3c4'); },
  owl(ctx, c) { E(ctx, 0, 6, 30, 40, c); E(ctx, 0, 18, 19, 26, shade(c, 52));
    TRI(ctx, -26, -26, -18, -48, -6, -30, c); TRI(ctx, 26, -26, 18, -48, 6, -30, c);
    C(ctx, -12, -14, 10, '#fff3d6'); C(ctx, 12, -14, 10, '#fff3d6');
    C(ctx, -12, -14, 4.6, '#24183f'); C(ctx, 12, -14, 4.6, '#24183f');
    TRI(ctx, -5, -2, 5, -2, 0, 7, '#f5a83d');
    E(ctx, -30, 12, 10, 24, shade(c, -26), 0.3); E(ctx, 30, 12, 10, 24, shade(c, -26), -0.3); },
  mushroom(ctx, c) { R(ctx, -11, 2, 22, 40, '#f3e2bb', 8);
    ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(0, 4, 40, 28, 0, Math.PI, 7); ctx.fill();
    C(ctx, -16, -12, 6, '#fff3d6'); C(ctx, 12, -18, 5, '#fff3d6'); C(ctx, 24, -4, 4, '#fff3d6'); },
  telescope(ctx, c) { ctx.save(); ctx.rotate(-0.62); R(ctx, -78, -17, 156, 34, c, 14);
    R(ctx, 52, -21, 30, 42, shade(c, -42), 8); R(ctx, -78, -17, 26, 34, shade(c, 36), 10);
    ctx.restore(); LN(ctx, -6, 18, -44, 92, '#6b4226', 9); LN(ctx, 4, 18, 40, 92, '#6b4226', 9);
    LN(ctx, 0, 18, 0, 92, '#54331d', 8); C(ctx, 0, 14, 11, shade(c, -52)); },
  chart(ctx, c) { R(ctx, -52, -62, 104, 124, c, 6); R(ctx, -52, -62, 104, 16, '#c99b4a', 6);
    const pts = [[-32, 30], [-12, 2], [8, 18], [28, -18], [36, -38]];
    for (let i = 0; i < pts.length - 1; i++)
      LN(ctx, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], '#5b3a8e', 3);
    for (const [x, y] of pts) C(ctx, x, y, 5, '#d96f9e');
    C(ctx, -34, -34, 9, '#ffcf5c'); },
  globe(ctx, c) { C(ctx, 0, -14, 44, c);
    E(ctx, -16, -28, 20, 13, '#3f9d6e', -0.4); E(ctx, 18, 2, 16, 20, '#3f9d6e', 0.5);
    E(ctx, -8, 14, 13, 9, '#7db35a', 0.3); ARC(ctx, 0, -14, 44, -2.4, -0.7, 'rgba(255,255,255,.7)', 5);
    LN(ctx, 0, 30, 0, 52, '#6b4226', 8); R(ctx, -34, 52, 68, 10, '#6b4226', 5); },
  comet(ctx, c) { for (let i = 0; i < 4; i++)
      LN(ctx, -8 - i * 4, 6 + i * 9, -74 - i * 8, 44 + i * 12, c, 6 - i);
    C(ctx, 8, 0, 21, '#fff3c4'); C(ctx, 8, 0, 13, c); },
  chair(ctx, c) { R(ctx, -30, -52, 13, 74, c, 5); R(ctx, -30, -52, 58, 12, c, 5);
    R(ctx, -30, -18, 58, 11, shade(c, 22), 5); R(ctx, -34, 20, 72, 13, c, 5);
    R(ctx, -30, 33, 11, 42, shade(c, -26), 4); R(ctx, 22, 33, 11, 42, shade(c, -26), 4); },
  train(ctx, c) { R(ctx, -118, -34, 196, 72, c, 14); R(ctx, 62, -62, 58, 100, shade(c, -30), 12);
    R(ctx, -118, -34, 196, 16, shade(c, 34), 8);
    for (let i = 0; i < 4; i++) R(ctx, -100 + i * 44, -14, 30, 30, '#ffe9b8', 6);
    R(ctx, 76, -48, 32, 30, '#aee9ec', 6); R(ctx, -104, -66, 26, 34, '#3a2450', 5);
    C(ctx, -84, 48, 19, '#3a2450'); C(ctx, -20, 48, 19, '#3a2450'); C(ctx, 62, 48, 23, '#3a2450');
    C(ctx, -84, 48, 8, '#c99b4a'); C(ctx, -20, 48, 8, '#c99b4a'); C(ctx, 62, 48, 9, '#c99b4a');
    C(ctx, -96, -84, 13, 'rgba(255,255,255,.85)'); C(ctx, -74, -98, 17, 'rgba(255,255,255,.7)'); },
  tower(ctx, c) { R(ctx, -34, -30, 68, 150, c, 6); TRI(ctx, -46, -30, 46, -30, 0, -92, '#5b3a8e');
    C(ctx, 0, 6, 27, '#f3e2bb'); LN(ctx, 0, 6, 0, -14, '#3a2450', 5); LN(ctx, 0, 6, 15, 14, '#3a2450', 5);
    R(ctx, -13, 66, 26, 54, shade(c, -38), 10); },
  snowman(ctx, c) { C(ctx, 0, 44, 38, c); C(ctx, 0, -12, 27, c);
    C(ctx, -9, -18, 3.6, '#24183f'); C(ctx, 9, -18, 3.6, '#24183f');
    TRI(ctx, 0, -12, 30, -6, 0, -4, '#f07840'); R(ctx, -22, -52, 44, 10, '#3a2450', 4);
    R(ctx, -15, -78, 30, 28, '#3a2450', 4); R(ctx, -24, 8, 48, 13, '#d96f9e', 6);
    C(ctx, 0, 36, 4, '#3a2450'); C(ctx, 0, 54, 4, '#3a2450');
    LN(ctx, -32, 30, -62, 2, '#6b4226', 6); LN(ctx, 32, 30, 62, -4, '#6b4226', 6); },
  pine(ctx, c) { R(ctx, -8, 52, 16, 34, '#6b4226', 4);
    TRI(ctx, -46, 58, 46, 58, 0, -6, c); TRI(ctx, -38, 14, 38, 14, 0, -48, shade(c, 16));
    TRI(ctx, -28, -26, 28, -26, 0, -84, shade(c, 32));
    C(ctx, -16, 22, 5, '#ff8f7a'); C(ctx, 14, -8, 5, '#ffcf5c'); C(ctx, 2, -46, 5, '#ff9ec7'); },
  sign(ctx, c) { R(ctx, -6, -6, 12, 84, '#6b4226', 4); R(ctx, -52, -52, 104, 48, c, 8);
    R(ctx, -52, -52, 104, 12, '#c99b4a', 6);
    LN(ctx, -34, -24, 30, -24, '#5b3a8e', 6); TRI(ctx, 30, -34, 46, -24, 30, -14, '#5b3a8e'); },
  suitcase(ctx, c) { R(ctx, -46, -30, 92, 68, c, 12); R(ctx, -46, -6, 92, 10, shade(c, -44), 4);
    ARC(ctx, 0, -30, 20, Math.PI, 7, shade(c, -52), 7);
    R(ctx, -30, -30, 12, 68, '#5b3a8e', 4); R(ctx, 18, -30, 12, 68, '#5b3a8e', 4);
    C(ctx, 0, 18, 9, '#ff9ec7'); },
  gift(ctx, c) { R(ctx, -38, -14, 76, 58, c, 7); R(ctx, -44, -34, 88, 24, shade(c, -26), 7);
    R(ctx, -7, -34, 14, 78, '#ffcf5c', 3);
    E(ctx, -16, -46, 16, 10, '#ffcf5c', -0.5); E(ctx, 16, -46, 16, 10, '#ffcf5c', 0.5); },
  bench(ctx, c) { R(ctx, -56, -34, 112, 12, c, 5); R(ctx, -56, -12, 112, 11, shade(c, 24), 5);
    R(ctx, -60, 14, 120, 13, c, 5); R(ctx, -48, 27, 11, 40, shade(c, -34), 4);
    R(ctx, 37, 27, 11, 40, shade(c, -34), 4); },
  coral(ctx, c) { ctx.strokeStyle = c; ctx.lineCap = 'round';
    for (const [x, h, w] of [[-26, 78, 15], [0, 104, 18], [28, 66, 14], [12, 84, 12]]) {
      ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, 56);
      ctx.quadraticCurveTo(x + 8, 56 - h * 0.6, x - 4, 56 - h); ctx.stroke();
      C(ctx, x - 4, 52 - h, w * 0.55, shade(c, 38)); }
    E(ctx, 0, 58, 52, 13, shade(c, -36)); },
  fish(ctx, c) { E(ctx, 0, 0, 42, 24, c); TRI(ctx, 34, 0, 66, -26, 66, 26, shade(c, -28));
    C(ctx, -22, -6, 5.5, '#17301f'); ARC(ctx, -6, 0, 22, -1.1, 1.1, shade(c, -40), 5);
    TRI(ctx, -2, -20, 16, -40, 22, -16, shade(c, 26)); E(ctx, 2, 12, 15, 8, shade(c, 30), 0.5); },
  turtle(ctx, c) { E(ctx, 0, 6, 56, 36, c); E(ctx, 0, 0, 42, 27, shade(c, 30));
    for (const [x, y] of [[-20, -8], [8, -14], [24, 8], [-6, 12]])
      ARC(ctx, x, y, 12, 0, 7, shade(c, -34), 4);
    C(ctx, 62, -8, 15, shade(c, 44)); C(ctx, 67, -12, 3.6, '#17301f');
    E(ctx, -40, 38, 20, 10, shade(c, 20), 0.5); E(ctx, 38, 38, 20, 10, shade(c, 20), -0.5); },
  jellyfish(ctx, c) { ctx.fillStyle = c; ctx.beginPath();
    ctx.ellipse(0, -8, 38, 34, 0, Math.PI, 7); ctx.fill();
    E(ctx, 0, -8, 38, 12, shade(c, -22));
    ctx.strokeStyle = shade(c, 20); ctx.lineCap = 'round';
    for (let i = -2; i <= 2; i++) { ctx.lineWidth = 6; ctx.beginPath();
      ctx.moveTo(i * 15, 2); ctx.quadraticCurveTo(i * 15 + 12, 34, i * 15 - 6, 66); ctx.stroke(); }
    C(ctx, -13, -20, 4, '#3a2450'); C(ctx, 13, -20, 4, '#3a2450'); },
  shell(ctx, c) { ctx.fillStyle = c; ctx.beginPath();
    ctx.ellipse(0, 10, 44, 38, 0, Math.PI, 7); ctx.fill();
    for (let i = -2; i <= 2; i++) LN(ctx, 0, 42, i * 19, -18 + Math.abs(i) * 8, shade(c, -42), 5);
    E(ctx, 0, 42, 30, 11, shade(c, -26)); C(ctx, 0, 30, 10, '#fff3d6'); },
  pearl(ctx, c) { E(ctx, 0, 26, 46, 16, '#8e6fd8'); C(ctx, 0, 0, 27, c);
    C(ctx, -10, -11, 8, 'rgba(255,255,255,.9)'); ARC(ctx, 0, 0, 27, 0.4, 1.9, shade(c, -36), 5); },
  anchor(ctx, c) { ARC(ctx, 0, -48, 13, 0, 7, c, 7);
    LN(ctx, 0, -36, 0, 44, c, 9); LN(ctx, -30, -18, 30, -18, c, 8);
    ARC(ctx, 0, 8, 40, 0.25, Math.PI - 0.25, c, 9);
    TRI(ctx, -44, 22, -26, 14, -30, 38, c); TRI(ctx, 44, 22, 26, 14, 30, 38, c); },
  tent(ctx, c) { TRI(ctx, -84, 62, 84, 62, 0, -72, c); TRI(ctx, 0, -72, 84, 62, 0, 62, shade(c, -34));
    TRI(ctx, -26, 62, 26, 62, 0, -6, '#3a2450');
    LN(ctx, -84, 62, -104, 78, '#f3e2bb', 4); LN(ctx, 84, 62, 104, 78, '#f3e2bb', 4);
    TRI(ctx, 0, -72, 30, -62, 0, -50, '#ffcf5c'); },
  camel(ctx, c) { E(ctx, 0, 6, 58, 32, c); E(ctx, -18, -26, 24, 20, shade(c, 14));
    E(ctx, 22, -24, 22, 18, shade(c, 14));
    ctx.strokeStyle = c; ctx.lineWidth = 19; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(48, -8); ctx.quadraticCurveTo(74, -34, 72, -62); ctx.stroke();
    E(ctx, 80, -66, 21, 13, shade(c, 10), 0.25); C(ctx, 86, -70, 3.6, '#3a2450');
    R(ctx, -30, -44, 52, 24, '#b33a48', 7); R(ctx, -30, -44, 52, 8, '#ffcf5c', 4);
    for (const x of [-40, -18, 26, 46]) LN(ctx, x, 30, x + 4, 76, shade(c, -22), 11); },
  cactus(ctx, c) { R(ctx, -16, -72, 32, 132, c, 16);
    ARC(ctx, -34, -18, 20, Math.PI * 0.5, Math.PI * 1.5, c, 17);
    ARC(ctx, 34, -34, 20, Math.PI * 1.5, Math.PI * 0.5, c, 17);
    C(ctx, 0, -80, 11, '#ff9ec7'); C(ctx, 0, -80, 5, '#ffe9b8');
    for (const [x, y] of [[-7, -40], [8, -8], [-6, 26]]) C(ctx, x, y, 3, shade(c, 60)); },
  palm(ctx, c) { ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 15; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 78); ctx.quadraticCurveTo(16, 6, 6, -58); ctx.stroke();
    for (let i = 0; i < 6; i++) { const a = Math.PI * (0.08 + i * 0.17);
      ctx.strokeStyle = c; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(6, -58);
      ctx.quadraticCurveTo(6 + Math.cos(a) * 52, -58 - Math.sin(a) * 44 - 12,
        6 + Math.cos(a) * 84, -58 - Math.sin(a) * 30 + 26); ctx.stroke(); }
    C(ctx, -4, -48, 10, '#6b4226'); C(ctx, 16, -46, 10, '#6b4226'); },
  jar(ctx, c) { E(ctx, 0, 14, 36, 44, c); R(ctx, -20, -44, 40, 18, shade(c, -34), 7);
    ARC(ctx, 0, 4, 27, -2.5, -0.8, 'rgba(255,255,255,.6)', 6);
    R(ctx, -36, 8, 72, 12, '#ffcf5c', 5); },
  rug(ctx, c) { ctx.save(); ctx.transform(1, 0, -0.24, 0.42, 0, 0);
    R(ctx, -72, -52, 144, 104, c, 8); R(ctx, -56, -38, 112, 76, shade(c, 42), 6);
    R(ctx, -38, -24, 76, 48, '#d96f9e', 5); ctx.restore(); },
  pot(ctx, c) { TRI(ctx, -34, -26, 34, -26, 24, 44, c); TRI(ctx, 34, -26, 24, 44, -24, 44, shade(c, -26));
    R(ctx, -40, -40, 80, 17, shade(c, -40), 7); E(ctx, 0, -40, 30, 8, '#5b3a17'); },
  kite(ctx, c) { TRI(ctx, 0, -56, 40, 0, 0, 58, c); TRI(ctx, 0, -56, -40, 0, 0, 58, shade(c, 34));
    LN(ctx, -40, 0, 40, 0, '#f3e2bb', 4); LN(ctx, 0, -56, 0, 58, '#f3e2bb', 4);
    ctx.strokeStyle = '#f3e2bb'; ctx.lineWidth = 3; ctx.beginPath();
    ctx.moveTo(0, 58); ctx.quadraticCurveTo(-24, 92, 8, 118); ctx.stroke();
    TRI(ctx, -12, 88, 6, 94, -8, 106, '#ffcf5c'); },
  umbrella(ctx, c) { ctx.fillStyle = c; ctx.beginPath();
    ctx.ellipse(0, -6, 76, 52, 0, Math.PI, 7); ctx.fill();
    for (const x of [-50, -18, 18, 50]) ARC(ctx, x, -8, 17, 0, Math.PI, shade(c, -30), 5);
    TRI(ctx, 0, -58, -34, -12, 34, -12, shade(c, 34));
    LN(ctx, 0, -62, 0, 58, '#6b4226', 7); ARC(ctx, 10, 58, 11, 0, Math.PI, '#6b4226', 7); },
  chimney(ctx, c) { R(ctx, -32, -62, 64, 124, c, 6); R(ctx, -40, -76, 80, 18, shade(c, -36), 6);
    for (let r = 0; r < 4; r++) LN(ctx, -32, -30 + r * 28, 32, -30 + r * 28, shade(c, -30), 4);
    C(ctx, -12, -96, 14, 'rgba(255,255,255,.8)'); C(ctx, 12, -112, 18, 'rgba(255,255,255,.65)'); },
  shirt(ctx, c) { LN(ctx, -72, -44, 72, -34, '#f3e2bb', 4);
    TRI(ctx, -16, -42, -52, -16, -34, 6, c); TRI(ctx, 16, -40, 52, -14, 34, 8, c);
    R(ctx, -34, -42, 68, 84, c, 8); R(ctx, -34, 26, 68, 13, shade(c, -36), 5);
    C(ctx, 0, -8, 13, '#ffcf5c'); R(ctx, 14, 8, 15, 15, shade(c, -40), 3); },
  bird(ctx, c) { E(ctx, 0, 6, 34, 25, c, -0.25); C(ctx, 30, -14, 17, shade(c, 22));
    TRI(ctx, 44, -16, 66, -8, 44, -2, '#f07840'); C(ctx, 34, -18, 3.6, '#24183f');
    E(ctx, -8, 2, 22, 13, shade(c, -34), -0.5);
    TRI(ctx, -30, 0, -62, -18, -54, 16, shade(c, -20));
    LN(ctx, -4, 30, -4, 48, '#8a5a2b', 4); LN(ctx, 12, 28, 12, 48, '#8a5a2b', 4); },
  bucket(ctx, c) { TRI(ctx, -36, -30, 36, -30, 27, 46, c); TRI(ctx, 36, -30, 27, 46, -27, 46, shade(c, -28));
    E(ctx, 0, -30, 36, 10, '#aee9ec'); ARC(ctx, 0, -32, 34, Math.PI, 7, shade(c, -46), 6); },
  house(ctx, c) { R(ctx, -64, -24, 128, 96, c, 7); TRI(ctx, -78, -24, 78, -24, 0, -88, '#b33a48');
    R(ctx, -16, 14, 34, 58, '#6b4226', 12); C(ctx, 8, 44, 4, '#ffcf5c');
    R(ctx, -52, -4, 28, 28, '#aee9ec', 5); R(ctx, 30, -4, 28, 28, '#aee9ec', 5);
    LN(ctx, -38, -4, -38, 24, '#6b4226', 4); LN(ctx, 44, -4, 44, 24, '#6b4226', 4);
    R(ctx, 34, -78, 20, 38, '#8a4a3a', 4); },
  oven(ctx, c) { R(ctx, -56, -52, 112, 112, c, 12); R(ctx, -56, -52, 112, 22, shade(c, -40), 10);
    ARC(ctx, 0, 22, 36, Math.PI, 7, '#331d24', 26);
    E(ctx, 0, 22, 27, 20, '#f07840'); E(ctx, 0, 28, 16, 12, '#ffcf5c');
    for (const x of [-34, 0, 34]) C(ctx, x, -41, 7, '#ffcf5c'); },
  cupcake(ctx, c) { TRI(ctx, -38, 2, 38, 2, 26, 58, '#c98d3e'); TRI(ctx, 38, 2, 26, 58, -26, 58, '#a96a2e');
    for (const x of [-20, 0, 20]) LN(ctx, x, 8, x * 0.7, 52, '#8a5a2b', 5);
    C(ctx, -22, -8, 21, c); C(ctx, 20, -10, 23, shade(c, 18)); C(ctx, 0, -30, 24, shade(c, 34));
    C(ctx, 0, -56, 11, '#b33a48'); LN(ctx, 2, -64, 12, -78, '#2c5a3a', 4); },
  bread(ctx, c) { E(ctx, 0, 8, 56, 34, c); E(ctx, 0, -8, 46, 26, shade(c, 26));
    for (const x of [-26, 0, 26]) ARC(ctx, x, -16, 12, Math.PI * 1.1, Math.PI * 1.8, '#8a5a2b', 6); },
  wheat(ctx, c) { for (let i = -2; i <= 2; i++) { LN(ctx, i * 13, 66, i * 17, -34, shade(c, -30), 5);
      for (let j = 0; j < 4; j++) { E(ctx, i * 17 - 10, -30 + j * 17, 12, 6, c, -0.7);
        E(ctx, i * 17 + 10, -30 + j * 17, 12, 6, shade(c, 24), 0.7); } } },
  pin(ctx, c) { ctx.save(); ctx.rotate(-0.5); R(ctx, -58, -17, 116, 34, c, 16);
    R(ctx, -88, -8, 32, 16, shade(c, -42), 8); R(ctx, 56, -8, 32, 16, shade(c, -42), 8);
    R(ctx, -58, -17, 116, 10, shade(c, 34), 5); R(ctx, 26, -17, 13, 34, '#d96f9e', 4); ctx.restore(); },
  postbox(ctx, c) { R(ctx, -42, -58, 84, 118, c, 16); R(ctx, -42, -58, 84, 26, shade(c, -38), 13);
    R(ctx, -28, -18, 56, 11, '#331d24', 5); R(ctx, -28, 8, 56, 34, '#f3e2bb', 5);
    LN(ctx, -18, 20, 18, 20, '#5b3a8e', 5); LN(ctx, -18, 32, 8, 32, '#5b3a8e', 5);
    R(ctx, -30, 60, 13, 26, shade(c, -44), 4); R(ctx, 17, 60, 13, 26, shade(c, -44), 4); },
  envelope(ctx, c) { R(ctx, -58, -38, 116, 78, c, 7);
    TRI(ctx, -58, -38, 58, -38, 0, 18, shade(c, -30));
    LN(ctx, -58, 40, -8, -2, shade(c, -44), 4); LN(ctx, 58, 40, 8, -2, shade(c, -44), 4);
    C(ctx, 0, 6, 13, '#d96f9e'); C(ctx, 0, 6, 6, '#ffcf5c'); R(ctx, 34, -30, 17, 21, '#7fd4d9', 3); C(ctx, 42, -20, 5, '#fff3c4'); },
  octopus(ctx, c) { ctx.fillStyle = c; ctx.beginPath();
    ctx.ellipse(0, -16, 44, 42, 0, Math.PI, 7); ctx.fill(); E(ctx, 0, -14, 44, 15, c);
    ctx.strokeStyle = shade(c, -16); ctx.lineCap = 'round';
    for (let i = -3; i <= 3; i++) { ctx.lineWidth = 13; ctx.beginPath();
      ctx.moveTo(i * 13, 0); ctx.quadraticCurveTo(i * 17, 38, i * 13 + (i % 2 ? 16 : -16), 62);
      ctx.stroke(); }
    C(ctx, -15, -24, 5, '#33182e'); C(ctx, 15, -24, 5, '#33182e');
    ARC(ctx, 0, -12, 12, 0.3, Math.PI - 0.3, '#33182e', 4);
    C(ctx, -28, -42, 6, shade(c, 44)); C(ctx, 24, -48, 5, shade(c, 44)); },
  chest(ctx, c) { R(ctx, -56, -8, 112, 62, c, 8);
    ctx.fillStyle = shade(c, 22); ctx.beginPath();
    ctx.ellipse(0, -8, 56, 34, 0, Math.PI, 7); ctx.fill();
    R(ctx, -56, -14, 112, 13, '#5b3a17', 5); R(ctx, -11, -30, 22, 44, '#ffcf5c', 6);
    C(ctx, 0, -2, 7, '#8a5a2b'); for (const x of [-40, 40]) R(ctx, x - 6, -36, 12, 90, '#5b3a17', 4); },
  seaweed(ctx, c) { ctx.strokeStyle = c; ctx.lineCap = 'round';
    for (let i = -2; i <= 2; i++) { ctx.lineWidth = 13; ctx.beginPath();
      ctx.moveTo(i * 17, 72); ctx.quadraticCurveTo(i * 17 + 22, 10, i * 17 - 8, -66 - Math.abs(i) * -14);
      ctx.stroke(); }
    for (const [x, y] of [[-24, -20], [14, 6], [30, -44]]) C(ctx, x, y, 7, shade(c, 52)); },
  key(ctx, c) { ARC(ctx, -30, 0, 24, 0, 7, c, 11); LN(ctx, -8, 0, 58, 0, c, 11);
    LN(ctx, 38, 0, 38, 24, c, 10); LN(ctx, 58, 0, 58, 32, c, 10);
    C(ctx, -30, 0, 7, shade(c, -52)); },
  whale(ctx, c) { E(ctx, -6, 0, 86, 40, c); E(ctx, -6, 16, 70, 24, shade(c, 42));
    TRI(ctx, 66, -6, 112, -44, 104, 4, c); TRI(ctx, 66, 10, 108, 38, 92, 2, shade(c, -24));
    C(ctx, -58, -8, 7, '#24183f'); ARC(ctx, -74, 8, 16, 0.2, 2.4, '#24183f', 5);
    TRI(ctx, -16, 30, 16, 62, 30, 24, shade(c, -18));
    for (const [x, y] of [[-38, -34], [-8, -44], [22, -36]]) C(ctx, x, y, 5, '#d9f6f7'); },
  crane(ctx, c) { TRI(ctx, -58, 26, 6, -8, 34, 30, c); TRI(ctx, 6, -8, -34, -58, 30, -30, shade(c, 26));
    TRI(ctx, 6, -8, 74, -34, 34, 30, shade(c, -16)); TRI(ctx, 34, 30, 78, 44, 20, 44, shade(c, -30));
    LN(ctx, -58, 26, -88, 44, shade(c, -24), 7); C(ctx, 66, -30, 5, '#b33a48'); },
  lighthouse(ctx, c) { TRI(ctx, -34, 96, -20, -52, 20, -52, c); TRI(ctx, 34, 96, 20, -52, -20, -52, shade(c, -20));
    R(ctx, -27, -18, 54, 22, '#b33a48', 3); R(ctx, -31, 34, 62, 22, '#b33a48', 3);
    R(ctx, -24, -84, 48, 34, '#3a2450', 5); C(ctx, 0, -67, 13, '#ffcf5c');
    TRI(ctx, -30, -84, 0, -112, 30, -84, '#5b3a8e'); R(ctx, -10, 58, 20, 38, '#3a2450', 8); },
  beehive(ctx, c) { E(ctx, 0, -38, 34, 26, c); E(ctx, 0, -6, 48, 30, shade(c, -12));
    E(ctx, 0, 30, 56, 32, shade(c, -24)); E(ctx, 0, 64, 46, 26, shade(c, -36));
    E(ctx, 0, 34, 15, 19, '#5b3a17'); LN(ctx, 0, -78, 0, -58, '#5b3a17', 8);
    for (const [x, y] of [[-72, -30], [74, -12], [58, -58]]) {
      E(ctx, x, y, 13, 9, '#ffcf5c'); E(ctx, x - 4, y - 13, 12, 6, 'rgba(217,246,247,.85)', -0.5); } },
  waterfall(ctx, c) { R(ctx, -58, -96, 116, 30, shade(c, -34), 8);
    for (let i = -2; i <= 2; i++) { ctx.strokeStyle = i % 2 ? '#aee9ec' : c; ctx.lineWidth = 17;
      ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(i * 21, -78);
      ctx.quadraticCurveTo(i * 25, 0, i * 19, 78); ctx.stroke(); }
    E(ctx, 0, 88, 78, 18, '#d9f6f7'); E(ctx, 0, 84, 52, 12, '#7fd4d9');
    for (const [x, y] of [[-52, 58], [48, 48], [0, 30]]) C(ctx, x, y, 6, '#ffffff'); },
};

function propState(plate, side, index) {
  const prop = plate.props[index];
  const diff = plate.diffs.find((d) => d[0] === index);
  const st = { kind: prop[0], x: prop[1], y: prop[2], s: prop[3], colour: prop[4], flip: 1 };
  if (!diff) return st;
  const [, type, arg] = diff;
  if (side === 'a') return type === 'extra' ? null : st;
  if (type === 'missing') return null;
  if (type === 'recolored') st.colour = arg;
  if (type === 'moved') { st.x += arg[0]; st.y += arg[1]; }
  if (type === 'resized') st.s *= arg;
  if (type === 'mirrored') st.flip = -1;
  return st;
}
function diffCentre(plate, diff) {
  const a = propState(plate, 'a', diff[0]);
  const b = propState(plate, 'b', diff[0]);
  const p = a || b, q = b || a;
  return { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2, r: Math.max(34, 46 * Math.max(p.s, q.s)) };
}
function drawPlate(ctx, plate, side, seed) {
  ctx.save();
  ctx.beginPath(); ctx.roundRect(0, 0, PW, PH, 10); ctx.clip();
  const bg = plateBackground(plate);
  if (bg) ctx.drawImage(bg, 0, 0, PW, PH);
  else drawBackdrop(ctx, plate, seed);
  const rnd = seeded(seed + 99);
  plate.props.forEach((prop, i) => {
    const st = propState(plate, side, i);
    if (!st) return;
    ctx.save();
    ctx.translate(st.x, st.y + 4); ctx.scale(st.s * st.flip, st.s);
    if (st.y > 350) { ctx.globalAlpha = 0.24; ctx.fillStyle = '#170f2c';
      ctx.beginPath(); ctx.ellipse(4, 58, 46, 12, 0, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1; ctx.translate(0, -4);
    PROP_PAINTERS[st.kind](ctx, st.colour);
    ctx.restore();
    brush(ctx, rnd, st.x - 18, st.y - 20, 70 * st.s, 44 * st.s, 'rgba(255,240,200,1)', 0.07);
  });
  grain(ctx);
  const vg = ctx.createRadialGradient(287, 260, 220, 287, 274, 470);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(20,10,40,.34)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, PW, PH);
  ctx.restore();
  ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(2, 2, PW - 4, PH - 4, 10); ctx.stroke();
}
function drawRing(ctx, x, y, r, t, reduced) {
  const pulse = reduced ? 1 : 1 + Math.sin(t / 280) * 0.045;
  ctx.save();
  ctx.strokeStyle = '#ffd23e'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(x, y, r * pulse, 0, 7); ctx.stroke();
  ctx.strokeStyle = '#fff3c4'; ctx.lineWidth = 2.4; ctx.setLineDash([7, 9]);
  ctx.beginPath(); ctx.arc(x, y, r * pulse, 0, 7); ctx.stroke();
  ctx.restore();
}

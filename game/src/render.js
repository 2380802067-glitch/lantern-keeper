// Painted rendering: three hand-drawn canvas scenes (cottage, cliff, lamp room),
// the verb/inventory bar, dialogue plate, objective pill, title and ending.
// Everything is vector shapes and gradients — no image assets.
import { W, H, SCENE_H, BAR_Y, PAL, ITEMS, VERBS } from './config.js';
import { drawWren, drawMara, drawCat, rr } from './character.js';
import { objective, sceneHotspots } from './world.js';

const FONT = '"Segoe UI", system-ui, sans-serif';
const SERIF = 'Georgia, "Times New Roman", serif';

// ---- shared layout (input.js hit-tests against these) -----------------------
export const verbRect = i => [16 + (i % 2) * 146, BAR_Y + 14 + Math.floor(i / 2) * 62, 138, 54];
export const invSlotRect = i => [336 + i * 92, BAR_Y + 34, 84, 104];
export const hintRect = () => [W - 252, BAR_Y + 14, 112, 54];
export const muteRect = () => [W - 128, BAR_Y + 14, 112, 54];
export const dlgRect = st => {
  const d = st?.dialogue;
  const n = d?.choices && d.idx === d.lines.length - 1 ? d.choices.length : 0;
  const h = n ? 116 + n * 44 : 126;
  return [70, SCENE_H - 14 - h, 840, h];
};
export const choiceRect = (st, i) => {
  const [x, y, w, h] = dlgRect(st);
  const n = st.dialogue?.choices?.length || 0;
  return [x + 28, y + h - n * 44 + i * 44 - 8, w - 56, 40];
};

// ---- small paint helpers ----------------------------------------------------
function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [o, col] of stops) g.addColorStop(o, col);
  return g;
}
function glow(c, x, y, r, col) {
  const g = c.createRadialGradient(x, y, 2, x, y, r);
  g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
}
function stars(c, t, n, ymax) {
  c.fillStyle = '#ffe9c4';
  for (let i = 0; i < n; i++) {
    const x = (i * 173.3) % W, y = (i * 97.7) % ymax;
    c.globalAlpha = 0.35 + 0.55 * Math.abs(Math.sin(t * 0.7 + i * 1.7));
    c.beginPath(); c.arc(x, y, i % 5 === 0 ? 2.2 : 1.3, 0, 7); c.fill();
  }
  c.globalAlpha = 1;
}
function rain(c, t, n = 70) {
  c.strokeStyle = 'rgba(190,215,240,.34)'; c.lineWidth = 2; c.lineCap = 'round';
  c.beginPath();
  for (let i = 0; i < n; i++) {
    const x = ((i * 211.7 + t * 260) % (W + 80)) - 40;
    const y = ((i * 131.3 + t * 620) % (SCENE_H + 40)) - 20;
    c.moveTo(x, y); c.lineTo(x - 7, y + 22);
  }
  c.stroke();
}
function fireflies(c, t, n = 16) {
  for (let i = 0; i < n; i++) {
    const x = 120 + ((i * 149.3) % 1000) + Math.sin(t * 0.6 + i * 2.1) * 26;
    const y = 380 + ((i * 67.7) % 130) + Math.cos(t * 0.8 + i) * 14;
    const a = 0.25 + 0.6 * Math.abs(Math.sin(t * 1.3 + i * 1.9));
    glow(c, x, y, 13, `rgba(255,230,140,${a * 0.55})`);
    c.fillStyle = `rgba(255,240,170,${a})`;
    c.beginPath(); c.arc(x, y, 2.4, 0, 7); c.fill();
  }
}
function seaBand(c, t, y0, dawn = 0) {
  c.fillStyle = grad(c, 0, y0, 0, SCENE_H, dawn
    ? [[0, '#7a6a8a'], [0.4, '#3d5a7d'], [1, '#274b6d']]
    : [[0, '#3d5a7d'], [0.4, PAL.sea], [1, '#1b3852']]);
  c.fillRect(0, y0, W, SCENE_H - y0);
  // moon / dawn glitter path
  const gx = dawn ? 330 : 300;
  for (let i = 0; i < 46; i++) {
    const yy = y0 + 8 + (i * 37.7) % (SCENE_H - y0 - 16);
    const spread = 26 + (yy - y0) * 0.55;
    const xx = gx + Math.sin(i * 12.9 + t * 1.4) * spread;
    c.strokeStyle = dawn ? 'rgba(255,190,130,.55)' : 'rgba(200,225,250,.5)';
    c.lineWidth = 2.4; c.beginPath(); c.moveTo(xx - 14, yy); c.lineTo(xx + 14, yy); c.stroke();
  }
  // wave crests
  c.strokeStyle = 'rgba(157,195,216,.55)'; c.lineWidth = 3; c.lineCap = 'round';
  for (let r = 0; r < 4; r++) {
    c.beginPath();
    for (let x = -20; x <= W + 20; x += 26) {
      const y = y0 + 26 + r * 34 + Math.sin(x * 0.02 + t * (1.6 + r * 0.3) + r * 2) * 5;
      x === -20 ? c.moveTo(x, y) : c.lineTo(x, y);
    }
    c.stroke();
  }
}
function boat(c, x, y, s, t) {
  const bob = Math.sin(t * 1.2) * 4, tilt = Math.sin(t * 0.9) * 0.03;
  c.save(); c.translate(x, y + bob); c.rotate(tilt); c.scale(s, s);
  glow(c, 0, -46, 90, 'rgba(255,205,110,.35)');
  c.fillStyle = '#3a2c3f'; c.beginPath();
  c.moveTo(-86, 0); c.lineTo(92, 0); c.lineTo(66, 34); c.lineTo(-58, 34); c.closePath(); c.fill();
  c.fillStyle = '#c94f42'; c.fillRect(-86, -8, 178, 9);
  c.fillStyle = '#f7ead2'; rr(c, -30, -46, 74, 40, 5); c.fill();
  c.fillStyle = '#553620'; c.fillRect(-36, -56, 86, 12);
  c.fillStyle = '#ffd98a';
  for (const wx of [-18, 4, 26]) { rr(c, wx, -38, 14, 16, 3); c.fill(); }
  c.strokeStyle = '#3a2c3f'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(58, -6); c.lineTo(58, -104); c.stroke();
  c.fillStyle = '#ffd98a'; c.beginPath(); c.arc(58, -108, 7, 0, 7); c.fill();
  c.fillStyle = '#f2b950'; c.beginPath();
  c.moveTo(58, -100); c.lineTo(96, -88); c.lineTo(58, -76); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(230,245,255,.8)'; c.lineWidth = 3.4;
  c.beginPath(); c.moveTo(-70, 40); c.quadraticCurveTo(0, 52, 78, 40); c.stroke();
  c.restore();
}

// ---- scene: cliff (also title / ending backdrop) ----------------------------
function paintCliff(c, st, t, dawn = 0) {
  const f = st.flags;
  c.fillStyle = grad(c, 0, 0, 0, SCENE_H, dawn
    ? [[0, '#4a4a7d'], [0.45, '#c96a72'], [0.75, '#f2a65a'], [1, '#f7c873']]
    : [[0, PAL.duskTop], [0.45, PAL.duskMid], [0.78, PAL.duskLow], [1, '#c96a4a']]);
  c.fillRect(0, 0, W, SCENE_H);
  if (!dawn) stars(c, t, 70, 250);
  // moon / rising sun
  if (dawn) { glow(c, 330, 238, 190, 'rgba(255,200,120,.75)'); c.fillStyle = '#ffe3ae'; c.beginPath(); c.arc(330, 238, 40, 0, 7); c.fill(); }
  else {
    glow(c, 300, 92, 110, 'rgba(255,240,200,.5)');
    c.fillStyle = '#f7ead2'; c.beginPath(); c.arc(300, 92, 34, 0, 7); c.fill();
    c.fillStyle = 'rgba(190,170,150,.5)';
    c.beginPath(); c.arc(288, 82, 7, 0, 7); c.arc(312, 104, 5, 0, 7); c.fill();
  }
  // far headland (parallax layer)
  c.fillStyle = dawn ? 'rgba(90,70,105,.75)' : 'rgba(58,44,80,.8)';
  c.beginPath(); c.moveTo(0, 252); c.quadraticCurveTo(220, 196, 470, 238);
  c.quadraticCurveTo(700, 272, 920, 240); c.lineTo(920, 300); c.lineTo(0, 300); c.closePath(); c.fill();
  seaBand(c, t, 262, dawn);
  if (dawn || f.lampLit) boat(c, dawn ? 308 : 250, 330, 1.05, t);
  // cliff mass
  c.fillStyle = grad(c, 0, 330, 0, SCENE_H, [[0, '#5a4a63'], [1, '#372b42']]);
  c.beginPath(); c.moveTo(0, 452); c.quadraticCurveTo(300, 398, 640, 424);
  c.quadraticCurveTo(1000, 448, W, 420); c.lineTo(W, SCENE_H); c.lineTo(0, SCENE_H); c.closePath(); c.fill();
  c.fillStyle = grad(c, 0, 400, 0, SCENE_H, [[0, '#4d7d5c'], [1, '#2f5240']]);
  c.beginPath(); c.moveTo(0, 452); c.quadraticCurveTo(300, 398, 640, 424);
  c.quadraticCurveTo(1000, 448, W, 420); c.lineTo(W, 470);
  c.quadraticCurveTo(900, 500, 560, 478); c.quadraticCurveTo(240, 456, 0, 492); c.closePath(); c.fill();
  // path
  c.fillStyle = 'rgba(222,196,152,.85)'; c.beginPath();
  c.moveTo(120, 500); c.quadraticCurveTo(520, 462, 900, 486); c.quadraticCurveTo(1080, 496, 1180, 492);
  c.lineTo(1186, 522); c.quadraticCurveTo(700, 512, 140, 532); c.closePath(); c.fill();
  c.fillStyle = 'rgba(160,130,90,.6)';
  for (let i = 0; i < 26; i++) { c.beginPath(); c.ellipse(160 + (i * 41.3) % 1000, 492 + (i * 17.7) % 30, 7, 3, 0, 0, 7); c.fill(); }

  // cottage (left)
  c.fillStyle = '#6b4a3d'; rr(c, 36, 318, 178, 162, 6); c.fill();
  c.fillStyle = grad(c, 0, 240, 0, 330, [[0, '#8a4a3a'], [1, '#6b352a']]);
  c.beginPath(); c.moveTo(18, 326); c.lineTo(125, 238); c.lineTo(232, 326); c.closePath(); c.fill();
  c.fillStyle = '#553620'; rr(c, 168, 252, 26, 52, 3); c.fill();
  // chimney smoke
  c.fillStyle = 'rgba(240,235,240,.4)';
  for (let i = 0; i < 5; i++) {
    const yy = 240 - ((t * 22 + i * 26) % 120);
    c.beginPath(); c.arc(181 + Math.sin(t + i * 2) * 8 + (240 - yy) * 0.22, yy, 8 + (240 - yy) * 0.09, 0, 7); c.fill();
  }
  glow(c, 84, 392, 62, 'rgba(255,190,100,.55)');
  c.fillStyle = '#ffd98a'; rr(c, 58, 366, 52, 54, 5); c.fill();
  c.strokeStyle = '#553620'; c.lineWidth = 5; rr(c, 58, 366, 52, 54, 5); c.stroke();
  c.beginPath(); c.moveTo(84, 366); c.lineTo(84, 420); c.moveTo(58, 393); c.lineTo(110, 393); c.stroke();
  c.fillStyle = '#4a3220'; rr(c, 138, 356, 56, 124, 6); c.fill();
  c.fillStyle = PAL.gold; c.beginPath(); c.arc(184, 422, 5, 0, 7); c.fill();

  // bench + cat
  c.fillStyle = PAL.woodDark;
  rr(c, 522, 442, 224, 14, 5); c.fill(); rr(c, 522, 404, 224, 12, 5); c.fill();
  rr(c, 534, 456, 14, 34, 4); c.fill(); rr(c, 720, 456, 14, 34, 4); c.fill();
  rr(c, 530, 404, 12, 52, 4); c.fill(); rr(c, 726, 404, 12, 52, 4); c.fill();
  if (f.catFed && !st.inv.includes('key') && !f.shedOpen) { // the dropped key glints
    glow(c, 700, 436, 30, 'rgba(255,215,120,.8)');
    drawItemIcon(c, 'key', 700, 436, 0.62);
  }
  drawCat(c, 612, 446, 0.92, t, !!f.catFed);
  if (f.catFed) { // empty sardine tin beside him
    c.fillStyle = '#b8c4cc'; rr(c, 668, 432, 34, 13, 4); c.fill();
    c.fillStyle = '#8a9aa4'; rr(c, 668, 432, 34, 5, 2); c.fill();
  }

  // garden
  c.strokeStyle = '#6b4a2e'; c.lineWidth = 6; c.lineCap = 'round';
  for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(782 + i * 38, 470); c.lineTo(782 + i * 38, 428); c.stroke(); }
  c.beginPath(); c.moveTo(772, 444); c.lineTo(982, 444); c.stroke();
  for (let i = 0; i < 30; i++) {
    const x = 786 + (i * 37.7) % 188, y = 472 + (i * 23.3) % 30;
    c.strokeStyle = '#3f7d52'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(x, y + 12); c.quadraticCurveTo(x + Math.sin(t * 2 + i) * 4, y, x + Math.sin(t * 2 + i) * 6, y - 8); c.stroke();
    c.fillStyle = i % 3 ? '#f2a7c3' : '#f7ead2';
    c.beginPath(); c.arc(x + Math.sin(t * 2 + i) * 6, y - 10, 5, 0, 7); c.fill();
    c.fillStyle = PAL.gold; c.beginPath(); c.arc(x + Math.sin(t * 2 + i) * 6, y - 10, 2, 0, 7); c.fill();
  }

  // oil shed
  c.fillStyle = '#5d4630'; rr(c, 1000, 330, 142, 152, 5); c.fill();
  c.fillStyle = '#476b6b'; c.beginPath();
  c.moveTo(988, 336); c.lineTo(1071, 272); c.lineTo(1154, 336); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(40,26,16,.55)'; c.lineWidth = 3;
  for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(1000 + i * 28, 336); c.lineTo(1000 + i * 28, 480); c.stroke(); }
  if (f.shedOpen) {
    c.fillStyle = '#241a20'; rr(c, 1032, 356, 78, 126, 5); c.fill();
    glow(c, 1071, 410, 66, 'rgba(255,190,100,.4)');
    if (!f.shedLooted) {
      drawItemIcon(c, 'oil', 1052, 448, 0.8); drawItemIcon(c, 'wrench', 1092, 448, 0.8);
      drawItemIcon(c, 'wick', 1072, 398, 0.8);
    }
    c.fillStyle = '#6b4a2e'; rr(c, 1106, 356, 34, 126, 5); c.fill();
  } else {
    c.fillStyle = '#4a3620'; rr(c, 1032, 356, 78, 126, 5); c.fill();
    c.strokeStyle = '#33240f'; c.lineWidth = 4; rr(c, 1032, 356, 78, 126, 5); c.stroke();
    c.fillStyle = PAL.gold; rr(c, 1058, 408, 26, 30, 5); c.fill();
    c.strokeStyle = '#c9ccd4'; c.lineWidth = 5;
    c.beginPath(); c.arc(1071, 408, 11, Math.PI, 0); c.stroke();
    c.fillStyle = '#553620'; c.beginPath(); c.arc(1071, 420, 4.4, 0, 7); c.fill();
  }
  c.fillStyle = '#f7ead2'; c.font = `bold 17px ${FONT}`; c.textAlign = 'center';
  c.fillText('OIL', 1071, 318);

  // lighthouse (right)
  const lx = 1188;
  if (f.lampLit || dawn) { // rotating beam
    const ang = Math.sin(t * 0.55) * 0.5 - 0.12;
    c.save(); c.translate(lx, 96); c.rotate(ang);
    const bg = c.createLinearGradient(0, 0, -760, 0);
    bg.addColorStop(0, 'rgba(255,224,150,.55)'); bg.addColorStop(1, 'rgba(255,224,150,0)');
    c.fillStyle = bg; c.beginPath();
    c.moveTo(0, 0); c.lineTo(-780, -120); c.lineTo(-780, 130); c.closePath(); c.fill();
    c.restore();
  }
  for (let i = 0; i < 5; i++) { // striped tower, tapering
    const y0 = 150 + i * 68, wTop = 86 - i * 4, wBot = 90 - i * 4;
    c.fillStyle = i % 2 ? '#c94f42' : '#f3e6cf';
    c.beginPath(); c.moveTo(lx - wTop / 2, y0); c.lineTo(lx + wTop / 2, y0);
    c.lineTo(lx + wBot / 2, y0 + 68); c.lineTo(lx - wBot / 2, y0 + 68); c.closePath(); c.fill();
  }
  c.fillStyle = 'rgba(60,40,60,.22)'; c.fillRect(lx + 12, 150, 34, 340);
  c.fillStyle = '#ffd98a'; rr(c, lx - 13, 252, 26, 36, 12); c.fill();
  c.strokeStyle = '#553620'; c.lineWidth = 4; rr(c, lx - 13, 252, 26, 36, 12); c.stroke();
  c.fillStyle = '#3a2c3f'; rr(c, lx - 56, 128, 112, 24, 6); c.fill(); // gallery
  c.strokeStyle = '#3a2c3f'; c.lineWidth = 4;
  for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(lx - 50 + i * 17, 128); c.lineTo(lx - 50 + i * 17, 108); c.stroke(); }
  // lamp room glass
  if (f.lampLit || dawn) glow(c, lx, 96, 120, 'rgba(255,214,120,.85)');
  c.fillStyle = (f.lampLit || dawn) ? '#ffe9a8' : '#4a5a75';
  rr(c, lx - 38, 62, 76, 68, 8); c.fill();
  c.strokeStyle = '#3a2c3f'; c.lineWidth = 5; rr(c, lx - 38, 62, 76, 68, 8); c.stroke();
  c.beginPath(); c.moveTo(lx, 62); c.lineTo(lx, 130); c.moveTo(lx - 38, 96); c.lineTo(lx + 38, 96); c.stroke();
  c.fillStyle = '#8a3b2e'; c.beginPath();
  c.moveTo(lx - 48, 64); c.quadraticCurveTo(lx, 8, lx + 48, 64); c.closePath(); c.fill();
  c.fillStyle = PAL.gold; c.beginPath(); c.arc(lx, 22, 7, 0, 7); c.fill();
  // lighthouse door
  c.fillStyle = '#4a3220'; rr(c, lx - 27, 396, 54, 94, 22); c.fill();
  glow(c, lx, 410, 44, 'rgba(255,190,100,.4)');
  c.fillStyle = PAL.gold; c.beginPath(); c.arc(lx + 16, 446, 5, 0, 7); c.fill();

  drawMara(c, 392, 496, 1.02, t);
  if (!dawn) { rain(c, t, 46); fireflies(c, t, 12); }
}

// ---- scene: cottage interior -------------------------------------------------
function paintCottage(c, st, t) {
  const f = st.flags;
  c.fillStyle = grad(c, 0, 0, 0, SCENE_H, [[0, '#7d5648'], [0.7, '#6b463a'], [1, '#54362c']]);
  c.fillRect(0, 0, W, SCENE_H);
  c.strokeStyle = 'rgba(60,38,28,.35)'; c.lineWidth = 3;
  for (let x = 90; x < W; x += 128) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 448); c.stroke(); }
  // floor
  c.fillStyle = grad(c, 0, 448, 0, SCENE_H, [[0, '#7a5236'], [1, '#5a3a24']]);
  c.fillRect(0, 448, W, SCENE_H - 448);
  c.strokeStyle = 'rgba(46,28,16,.5)';
  for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(0, 462 + i * 14); c.lineTo(W, 458 + i * 14); c.stroke(); }
  // rug
  c.fillStyle = '#9c4a4a'; c.beginPath(); c.ellipse(660, 512, 240, 34, 0, 0, 7); c.fill();
  c.strokeStyle = '#e8c98a'; c.lineWidth = 4; c.beginPath(); c.ellipse(660, 512, 212, 26, 0, 0, 7); c.stroke();
  c.beginPath(); c.ellipse(660, 512, 150, 17, 0, 0, 7); c.stroke();

  // window with storm
  c.fillStyle = grad(c, 0, 64, 0, 260, [[0, PAL.duskTop], [0.7, PAL.duskMid], [1, PAL.duskLow]]);
  rr(c, 118, 72, 214, 180, 10); c.fill();
  stars(c, t, 14, 170);
  c.fillStyle = '#f7ead2'; c.beginPath(); c.arc(272, 112, 20, 0, 7); c.fill();
  c.fillStyle = '#274b6d'; c.fillRect(118, 206, 214, 46);
  c.strokeStyle = 'rgba(200,225,250,.7)'; c.lineWidth = 2.6;
  for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(130, 218 + i * 12); c.quadraticCurveTo(225, 210 + i * 12 + Math.sin(t * 2 + i) * 3, 322, 218 + i * 12); c.stroke(); }
  c.save(); rr(c, 118, 72, 214, 180, 10); c.clip(); rain(c, t, 26); c.restore();
  c.strokeStyle = PAL.woodDark; c.lineWidth = 10; rr(c, 118, 72, 214, 180, 10); c.stroke();
  c.lineWidth = 6; c.beginPath(); c.moveTo(225, 72); c.lineTo(225, 252); c.moveTo(118, 162); c.lineTo(332, 162); c.stroke();
  c.fillStyle = '#c94f42'; // curtains
  c.beginPath(); c.moveTo(112, 62); c.quadraticCurveTo(158, 160, 128, 262); c.lineTo(102, 262); c.lineTo(100, 62); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(338, 62); c.quadraticCurveTo(292, 160, 322, 262); c.lineTo(348, 262); c.lineTo(350, 62); c.closePath(); c.fill();

  // pantry shelf with jars + sardine tin
  c.fillStyle = PAL.woodDark; rr(c, 412, 168, 316, 16, 5); c.fill();
  rr(c, 440, 184, 14, 30, 4); c.fill(); rr(c, 686, 184, 14, 30, 4); c.fill();
  const jarCols = ['#c96a4a', '#7d9b5a', '#c9a44a', '#8a6aa8'];
  jarCols.forEach((col, i) => {
    const x = 438 + i * 58;
    c.fillStyle = col; rr(c, x, 112, 42, 58, 9); c.fill();
    c.fillStyle = 'rgba(255,255,255,.28)'; rr(c, x + 6, 120, 10, 42, 5); c.fill();
    c.fillStyle = PAL.woodDark; rr(c, x + 4, 102, 34, 13, 4); c.fill();
  });
  if (!f.tookSardines) {
    glow(c, 688, 140, 44, 'rgba(255,215,120,.5)');
    drawItemIcon(c, 'sardines', 688, 140, 1.05);
  } else { c.fillStyle = '#8a6a4a'; rr(c, 664, 118, 48, 52, 8); c.fill(); }

  // picture of the lighthouse
  c.fillStyle = '#3a2c3f'; rr(c, 776, 84, 150, 116, 6); c.fill();
  c.fillStyle = grad(c, 0, 92, 0, 192, [[0, '#e8875a'], [1, '#7a4a72']]); rr(c, 786, 94, 130, 96, 4); c.fill();
  c.fillStyle = '#f3e6cf'; c.fillRect(838, 116, 26, 74);
  c.fillStyle = '#c94f42'; c.fillRect(838, 134, 26, 16); c.fillRect(838, 166, 26, 16);
  glow(c, 851, 110, 34, 'rgba(255,220,140,.9)');
  c.fillStyle = '#ffe9a8'; c.beginPath(); c.arc(851, 110, 9, 0, 7); c.fill();

  // hanging lamp
  c.strokeStyle = '#33240f'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(1050, 0); c.lineTo(1050, 66); c.stroke();
  glow(c, 1050, 104, 130, 'rgba(255,200,110,.5)');
  c.fillStyle = '#3a2c20'; c.beginPath();
  c.moveTo(1018, 96); c.quadraticCurveTo(1050, 58, 1082, 96); c.closePath(); c.fill();
  c.fillStyle = '#ffd98a'; c.beginPath(); c.ellipse(1050, 104, 17, 21, 0, 0, 7); c.fill();

  // stove with fire
  c.fillStyle = '#3d3a42'; rr(c, 66, 318, 196, 164, 14); c.fill();
  c.fillStyle = '#2c2a32'; rr(c, 96, 238, 44, 86, 8); c.fill();
  glow(c, 164, 402, 110, 'rgba(255,150,60,.55)');
  c.fillStyle = '#1f1c24'; rr(c, 104, 352, 120, 104, 12); c.fill();
  for (let i = 0; i < 5; i++) {
    const fx = 126 + i * 20, fh = 34 + Math.sin(t * 7 + i * 2.4) * 12;
    c.fillStyle = i % 2 ? '#f2a03a' : '#e86a2e';
    c.beginPath(); c.moveTo(fx - 11, 448); c.quadraticCurveTo(fx, 448 - fh - 26, fx + 11, 448); c.closePath(); c.fill();
    c.fillStyle = '#ffd98a';
    c.beginPath(); c.moveTo(fx - 5, 448); c.quadraticCurveTo(fx, 448 - fh, fx + 5, 448); c.closePath(); c.fill();
  }
  c.fillStyle = '#553620'; rr(c, 116, 440, 96, 14, 6); c.fill();
  c.fillStyle = '#8a9aa4'; c.beginPath(); c.ellipse(196, 310, 30, 20, 0, 0, 7); c.fill(); // kettle
  c.strokeStyle = '#5a6a74'; c.lineWidth = 5;
  c.beginPath(); c.arc(196, 296, 18, Math.PI, 0); c.stroke();
  c.beginPath(); c.moveTo(222, 306); c.lineTo(244, 292); c.stroke();
  c.fillStyle = 'rgba(240,240,245,.5)';
  for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(248 + Math.sin(t * 3 + i) * 5, 282 - ((t * 26 + i * 18) % 52), 5 + i * 2, 0, 7); c.fill(); }

  // drawer cabinet
  c.fillStyle = grad(c, 0, 320, 0, 460, [[0, '#8a5f3d'], [1, '#6b4630']]);
  rr(c, 436, 322, 248, 136, 8); c.fill();
  c.fillStyle = PAL.woodDark; rr(c, 424, 306, 272, 22, 7); c.fill();
  for (let r = 0; r < 2; r++) for (let col = 0; col < 2; col++) {
    const x = 452 + col * 118, y = 338 + r * 58;
    const open = r === 0 && col === 0 && f.tookMatches;
    c.fillStyle = open ? '#4a3220' : '#7a5236'; rr(c, x, y, 104, 48, 6); c.fill();
    c.strokeStyle = 'rgba(46,28,16,.6)'; c.lineWidth = 3; rr(c, x, y, 104, 48, 6); c.stroke();
    c.fillStyle = PAL.gold; c.beginPath(); c.arc(x + 52, y + 24, 6, 0, 7); c.fill();
  }
  if (!f.tookMatches) { glow(c, 504, 300, 40, 'rgba(255,215,120,.45)'); drawItemIcon(c, 'matches', 504, 296, 0.95); }
  // mug + plant on cabinet
  c.fillStyle = '#c94f42'; rr(c, 612, 278, 30, 30, 5); c.fill();
  c.strokeStyle = '#c94f42'; c.lineWidth = 5; c.beginPath(); c.arc(646, 293, 10, -1.2, 1.2); c.stroke();
  c.fillStyle = '#a85f3d'; c.beginPath(); c.moveTo(652, 306); c.lineTo(690, 306); c.lineTo(682, 276); c.lineTo(660, 276); c.closePath(); c.fill();
  c.strokeStyle = '#3f7d52'; c.lineWidth = 5; c.lineCap = 'round';
  for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(671, 278); c.quadraticCurveTo(671 + i * 12, 252, 671 + i * 18, 238 + Math.abs(i) * 8); c.stroke(); }

  // table + logbook
  c.fillStyle = PAL.woodDark; rr(c, 752, 378, 312, 20, 7); c.fill();
  rr(c, 776, 398, 18, 78, 5); c.fill(); rr(c, 1022, 398, 18, 78, 5); c.fill();
  c.fillStyle = '#e8dcc2'; c.beginPath(); // open logbook
  c.moveTo(908, 376); c.quadraticCurveTo(866, 362, 842, 372); c.lineTo(842, 340);
  c.quadraticCurveTo(868, 330, 908, 342); c.quadraticCurveTo(948, 330, 974, 340);
  c.lineTo(974, 372); c.quadraticCurveTo(950, 362, 908, 376); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(90,70,50,.7)'; c.lineWidth = 2.4;
  for (let i = 0; i < 3; i++) {
    c.beginPath(); c.moveTo(852, 348 + i * 9); c.quadraticCurveTo(878, 342 + i * 9, 900, 348 + i * 9); c.stroke();
    c.beginPath(); c.moveTo(916, 348 + i * 9); c.quadraticCurveTo(942, 342 + i * 9, 964, 348 + i * 9); c.stroke();
  }
  glow(c, 1006, 352, 56, 'rgba(255,200,110,.6)'); // candle
  c.fillStyle = '#f7ead2'; rr(c, 998, 346, 16, 32, 4); c.fill();
  c.fillStyle = '#f2a03a'; c.beginPath();
  c.moveTo(1000, 346); c.quadraticCurveTo(1006, 326 + Math.sin(t * 9) * 3, 1012, 346); c.closePath(); c.fill();
  c.fillStyle = '#2f7d7a'; rr(c, 792, 348, 30, 30, 5); c.fill();

  // cat basket
  c.fillStyle = '#a8763e'; c.beginPath(); c.ellipse(384, 492, 82, 30, 0, 0, 7); c.fill();
  c.fillStyle = '#c94f6b'; c.beginPath(); c.ellipse(384, 484, 66, 21, 0, 0, 7); c.fill();
  c.strokeStyle = 'rgba(90,55,20,.65)'; c.lineWidth = 3.4;
  for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(384, 492 + i * 7, 82 - i * 8, 28 - i * 4, 0, 0.15, Math.PI - 0.15); c.stroke(); }
  c.fillStyle = '#f7ead2'; c.font = `bold 15px ${FONT}`; c.textAlign = 'center';
  c.fillText('BISCUIT', 384, 534);

  // door to cliff
  c.fillStyle = '#4a3220'; rr(c, 1120, 150, 124, 332, 10); c.fill();
  c.strokeStyle = 'rgba(20,12,8,.6)'; c.lineWidth = 4;
  rr(c, 1138, 176, 88, 120, 8); c.stroke(); rr(c, 1138, 322, 88, 128, 8); c.stroke();
  glow(c, 1182, 232, 52, 'rgba(150,180,230,.4)');
  c.fillStyle = '#5a6a8a'; rr(c, 1156, 196, 52, 66, 8); c.fill();
  c.strokeStyle = '#33240f'; c.lineWidth = 5; rr(c, 1156, 196, 52, 66, 8); c.stroke();
  c.fillStyle = PAL.gold; c.beginPath(); c.arc(1228, 322, 7, 0, 7); c.fill();
  // coat hooks + spare scarf
  c.fillStyle = '#c94f42'; rr(c, 1086, 206, 20, 74, 9); c.fill();
  c.fillStyle = '#2f7d7a'; rr(c, 1054, 206, 20, 60, 9); c.fill();
}

// ---- scene: lamp room --------------------------------------------------------
function paintLamp(c, st, t) {
  const f = st.flags;
  c.fillStyle = grad(c, 0, 0, 0, SCENE_H, [[0, '#4a4258'], [0.7, '#3d3648'], [1, '#2e2838']]);
  c.fillRect(0, 0, W, SCENE_H);
  // curved stone wall hint
  c.strokeStyle = 'rgba(20,16,28,.4)'; c.lineWidth = 3;
  for (let r = 0; r < 6; r++) { c.beginPath(); c.moveTo(0, 70 + r * 66); c.quadraticCurveTo(W / 2, 44 + r * 66, W, 70 + r * 66); c.stroke(); }
  c.fillStyle = grad(c, 0, 470, 0, SCENE_H, [[0, '#5a4a3d'], [1, '#42342a']]);
  c.fillRect(0, 470, W, SCENE_H - 470);
  c.strokeStyle = 'rgba(24,16,12,.55)';
  for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(0, 486 + i * 15); c.lineTo(W, 482 + i * 15); c.stroke(); }

  // big round window, storm sea beyond
  c.save(); c.beginPath(); c.arc(228, 188, 118, 0, 7); c.clip();
  c.fillStyle = grad(c, 0, 70, 0, 310, [[0, PAL.duskTop], [0.6, PAL.duskMid], [1, PAL.duskLow]]);
  c.fillRect(110, 70, 236, 236);
  stars(c, t, 16, 190);
  c.fillStyle = '#f7ead2'; c.beginPath(); c.arc(282, 124, 19, 0, 7); c.fill();
  seaBand(c, t, 226, 0);
  if (f.lampLit) boat(c, 228, 268, 0.62, t);
  rain(c, t, 30);
  c.restore();
  c.strokeStyle = '#8a6a3d'; c.lineWidth = 14; c.beginPath(); c.arc(228, 188, 118, 0, 7); c.stroke();
  c.lineWidth = 7; c.beginPath();
  c.moveTo(110, 188); c.lineTo(346, 188); c.moveTo(228, 70); c.lineTo(228, 306); c.stroke();
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    c.fillStyle = PAL.gold; c.beginPath();
    c.arc(228 + Math.cos(a) * 118, 188 + Math.sin(a) * 118, 6, 0, 7); c.fill();
  }

  // the great lamp
  const cx = 640, cy = 186;
  if (f.lampLit) {
    glow(c, cx, cy, 330, 'rgba(255,214,120,.75)');
    const ang = t * 0.55;
    for (const sgn of [1, -1]) {
      c.save(); c.translate(cx, cy); c.rotate(sgn > 0 ? ang : ang + Math.PI);
      const bg = c.createLinearGradient(0, 0, 560, 0);
      bg.addColorStop(0, 'rgba(255,228,160,.5)'); bg.addColorStop(1, 'rgba(255,228,160,0)');
      c.fillStyle = bg; c.beginPath();
      c.moveTo(0, 0); c.lineTo(580, -96); c.lineTo(580, 96); c.closePath(); c.fill();
      c.restore();
    }
  }
  // pedestal + reservoir
  c.fillStyle = '#5a4a3d'; rr(c, 576, 392, 128, 86, 8); c.fill();
  c.fillStyle = '#8a6a3d'; rr(c, 552, 322, 176, 78, 14); c.fill();
  c.fillStyle = '#a8843f'; rr(c, 552, 322, 176, 22, 11); c.fill();
  c.fillStyle = f.wickFitted ? '#e8a83a' : '#4a3a28'; // oil sight-glass
  rr(c, 696, 336, 16, 52, 7); c.fill();
  c.strokeStyle = '#553620'; c.lineWidth = 3.4; rr(c, 696, 336, 16, 52, 7); c.stroke();
  c.fillStyle = '#f7ead2'; c.font = `bold 16px ${FONT}`; c.textAlign = 'center';
  c.fillText('OIL', 616, 368);
  // lens drum
  c.fillStyle = '#3a2c3f'; rr(c, 506, 306, 268, 22, 8); c.fill();
  const lens = c.createRadialGradient(cx - 40, cy - 50, 20, cx, cy, 150);
  if (f.lampLit) { lens.addColorStop(0, '#fff6d8'); lens.addColorStop(0.45, '#ffd98a'); lens.addColorStop(1, '#e8873a'); }
  else { lens.addColorStop(0, '#7d8aa8'); lens.addColorStop(0.6, '#54627f'); lens.addColorStop(1, '#3d4a63'); }
  c.fillStyle = lens; rr(c, 520, 62, 240, 248, 26); c.fill();
  // Fresnel rings
  c.strokeStyle = f.lampLit ? 'rgba(180,110,30,.55)' : 'rgba(220,232,250,.4)'; c.lineWidth = 4;
  for (let i = 1; i <= 4; i++) { rr(c, 520 + i * 22, 62 + i * 22, 240 - i * 44, 248 - i * 44, 20); c.stroke(); }
  c.strokeStyle = '#8a6a3d'; c.lineWidth = 9; rr(c, 520, 62, 240, 248, 26); c.stroke();
  c.lineWidth = 5;
  for (const vx of [580, 640, 700]) { c.beginPath(); c.moveTo(vx, 62); c.lineTo(vx, 310); c.stroke(); }
  // flame / wick inside
  if (f.lampLit) {
    const fh = 74 + Math.sin(t * 8) * 8;
    c.fillStyle = '#f2a03a'; c.beginPath();
    c.moveTo(cx - 26, cy + 56); c.quadraticCurveTo(cx, cy + 56 - fh - 44, cx + 26, cy + 56); c.closePath(); c.fill();
    c.fillStyle = '#fff0c0'; c.beginPath();
    c.moveTo(cx - 13, cy + 56); c.quadraticCurveTo(cx, cy + 40 - fh, cx + 13, cy + 56); c.closePath(); c.fill();
  } else if (f.wickFitted) {
    c.strokeStyle = '#f7ead2'; c.lineWidth = 9; c.lineCap = 'round';
    c.beginPath(); c.moveTo(cx, cy + 58); c.quadraticCurveTo(cx + 6, cy + 18, cx - 2, cy - 8); c.stroke();
    glow(c, cx, cy + 10, 44, 'rgba(255,215,140,.35)');
  } else {
    c.fillStyle = 'rgba(30,24,40,.55)'; c.beginPath(); c.ellipse(cx, cy + 44, 34, 15, 0, 0, 7); c.fill();
    c.fillStyle = '#d8deea'; c.font = `bold 19px ${FONT}`;
    c.fillText('NO WICK', cx, cy + 50);
  }
  c.fillStyle = '#8a3b2e'; c.beginPath(); // cap
  c.moveTo(500, 66); c.quadraticCurveTo(cx, -6, 780, 66); c.closePath(); c.fill();
  c.fillStyle = PAL.gold; c.beginPath(); c.arc(cx, 26, 8, 0, 7); c.fill();

  // crank wheel
  const kx = 926, ky = 406, rot = f.crankTurned ? t * 0.9 : 0.5;
  c.fillStyle = '#5a4a3d'; rr(c, 896, 452, 60, 40, 6); c.fill();
  c.strokeStyle = f.crankFree ? '#a8843f' : '#6e6258'; c.lineWidth = 13;
  c.beginPath(); c.arc(kx, ky, 66, 0, 7); c.stroke();
  c.lineWidth = 9;
  for (let i = 0; i < 4; i++) {
    const a = rot + i * Math.PI / 2;
    c.beginPath(); c.moveTo(kx, ky); c.lineTo(kx + Math.cos(a) * 62, ky + Math.sin(a) * 62); c.stroke();
  }
  c.fillStyle = '#8a6a3d'; c.beginPath(); c.arc(kx, ky, 17, 0, 7); c.fill();
  const hx = kx + Math.cos(rot) * 66, hy = ky + Math.sin(rot) * 66;
  c.fillStyle = '#c94f42'; c.beginPath(); c.arc(hx, hy, 13, 0, 7); c.fill();
  if (!f.crankFree) { // rust + jammed tag
    c.fillStyle = 'rgba(168,85,31,.8)';
    for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(kx - 60 + (i * 29.7) % 120, ky - 58 + (i * 41.3) % 116, 6, 0, 7); c.fill(); }
    c.fillStyle = '#f7ead2'; rr(c, kx - 16, ky + 76, 104, 30, 7); c.fill();
    c.fillStyle = '#8a3b2e'; c.font = `bold 18px ${FONT}`; c.fillText('JAMMED', kx + 36, ky + 97);
  }

  // charts & tools shelf
  c.fillStyle = '#e8dcc2'; rr(c, 1024, 176, 196, 140, 6); c.fill();
  c.strokeStyle = '#8a6a4a'; c.lineWidth = 4; rr(c, 1024, 176, 196, 140, 6); c.stroke();
  c.strokeStyle = '#7d9bb8'; c.lineWidth = 3.4; c.beginPath();
  c.moveTo(1040, 292); c.quadraticCurveTo(1100, 226, 1150, 262); c.quadraticCurveTo(1184, 286, 1206, 240); c.stroke();
  c.fillStyle = '#c94f42'; c.font = `bold 22px ${FONT}`; c.fillText('✕', 1136, 252);
  c.fillStyle = '#553620'; c.font = `bold 16px ${SERIF}`; c.fillText('REEF OF TEETH', 1122, 202);
  c.fillStyle = PAL.woodDark; rr(c, 1016, 352, 212, 15, 5); c.fill();
  drawItemIcon(c, 'wrench', 1058, 330, 0.85);
  c.fillStyle = '#b8c4cc'; rr(c, 1104, 306, 34, 46, 6); c.fill(); // spare glass jar
  c.fillStyle = '#8a6a3d'; rr(c, 1160, 316, 44, 36, 6); c.fill();

  // stairs down
  c.fillStyle = '#241e2c'; rr(c, 66, 384, 176, 140, 12); c.fill();
  c.fillStyle = '#4a4258';
  for (let i = 0; i < 4; i++) rr(c, 82 + i * 8, 404 + i * 30, 150 - i * 16, 17, 4), c.fill();
  glow(c, 154, 452, 70, 'rgba(255,190,100,.35)');
  c.strokeStyle = '#8a6a3d'; c.lineWidth = 7; c.lineCap = 'round';
  c.beginPath(); c.moveTo(238, 384); c.lineTo(196, 516); c.stroke();
  c.fillStyle = '#f7ead2'; c.font = `bold 16px ${FONT}`; c.fillText('DOWN', 154, 364);

  // hanging tools + rope coil
  c.strokeStyle = '#a8843f'; c.lineWidth = 6;
  c.beginPath(); c.arc(428, 128, 30, 0, 7); c.stroke();
  c.beginPath(); c.arc(428, 128, 19, 0, 7); c.stroke();
  glow(c, 856, 120, 70, 'rgba(255,200,110,.4)');
  c.fillStyle = '#3a2c20'; rr(c, 842, 92, 28, 40, 5); c.fill();
  c.fillStyle = '#ffd98a'; rr(c, 848, 100, 16, 24, 3); c.fill();
}

// ---- item icons --------------------------------------------------------------
export function drawItemIcon(c, id, x, y, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.lineCap = 'round'; c.lineJoin = 'round';
  switch (id) {
    case 'matches':
      c.fillStyle = '#c94f42'; rr(c, -26, -17, 52, 34, 5); c.fill();
      c.fillStyle = '#f7ead2'; rr(c, -26, -6, 52, 13, 3); c.fill();
      c.strokeStyle = '#e8c98a'; c.lineWidth = 4;
      for (const dx of [-12, 0, 12]) { c.beginPath(); c.moveTo(dx, 14); c.lineTo(dx + 3, -22); c.stroke(); }
      c.fillStyle = '#8a3b2e';
      for (const dx of [-9, 3, 15]) { c.beginPath(); c.arc(dx, -24, 4.6, 0, 7); c.fill(); }
      break;
    case 'sardines':
      c.fillStyle = '#b8c4cc'; rr(c, -28, -15, 56, 32, 8); c.fill();
      c.fillStyle = '#2f7d7a'; rr(c, -28, -4, 56, 15, 4); c.fill();
      c.fillStyle = '#e8f2f8'; c.beginPath(); c.ellipse(-4, 3, 15, 5.4, 0, 0, 7); c.fill();
      c.beginPath(); c.moveTo(10, 3); c.lineTo(20, -3); c.lineTo(20, 9); c.closePath(); c.fill();
      c.fillStyle = PAL.ink; c.beginPath(); c.arc(-14, 2, 2, 0, 7); c.fill();
      c.strokeStyle = '#8a9aa4'; c.lineWidth = 3.4;
      c.beginPath(); c.arc(20, -18, 8, Math.PI * 0.9, Math.PI * 2.1); c.stroke();
      break;
    case 'key':
      c.strokeStyle = PAL.gold; c.lineWidth = 8;
      c.beginPath(); c.arc(-15, -8, 13, 0, 7); c.stroke();
      c.beginPath(); c.moveTo(-6, 2); c.lineTo(22, 24); c.stroke();
      c.lineWidth = 7;
      c.beginPath(); c.moveTo(14, 16); c.lineTo(24, 8); c.moveTo(21, 23); c.lineTo(31, 15); c.stroke();
      c.fillStyle = '#fff0c0'; c.beginPath(); c.arc(-19, -13, 3.4, 0, 7); c.fill();
      break;
    case 'oil':
      c.fillStyle = '#7d9b5a'; rr(c, -19, -8, 38, 34, 7); c.fill();
      c.beginPath(); c.moveTo(-10, -8); c.lineTo(2, -30); c.lineTo(12, -8); c.closePath(); c.fill();
      c.fillStyle = '#553620'; rr(c, -3, -38, 12, 10, 3); c.fill();
      c.strokeStyle = '#5a7a42'; c.lineWidth = 6;
      c.beginPath(); c.arc(22, 8, 12, -1.2, 1.2); c.stroke();
      c.fillStyle = '#f7ead2'; c.font = `bold 15px ${FONT}`; c.textAlign = 'center';
      c.fillText('OIL', 0, 16);
      break;
    case 'wrench':
      c.save(); c.rotate(-0.7);
      c.strokeStyle = '#aebac2'; c.lineWidth = 11;
      c.beginPath(); c.moveTo(0, -8); c.lineTo(0, 28); c.stroke();
      c.lineWidth = 10; c.beginPath(); c.arc(0, -19, 14, Math.PI * 0.75, Math.PI * 2.25); c.stroke();
      c.strokeStyle = '#7d8a94'; c.lineWidth = 4;
      c.beginPath(); c.moveTo(-4, 0); c.lineTo(-4, 26); c.stroke();
      c.restore();
      break;
    case 'wick': case 'oiledwick': {
      c.strokeStyle = id === 'wick' ? '#f3e6cf' : '#e8a83a'; c.lineWidth = 9;
      for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(0, 12 - i * 11, 24 - i * 4, 9, 0, 0, 7); c.stroke(); }
      c.beginPath(); c.moveTo(16, -16); c.quadraticCurveTo(28, -30, 20, -38); c.stroke();
      if (id === 'oiledwick') {
        c.fillStyle = '#ffd98a';
        for (const [dx, dy] of [[-14, 16], [8, 4], [18, -8]]) { c.beginPath(); c.arc(dx, dy, 3.6, 0, 7); c.fill(); }
      }
      break;
    }
    case 'flower':
      c.strokeStyle = '#3f7d52'; c.lineWidth = 5;
      c.beginPath(); c.moveTo(0, 28); c.quadraticCurveTo(-4, 4, 0, -12); c.stroke();
      c.fillStyle = '#f2a7c3';
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3;
        c.beginPath(); c.arc(Math.cos(a) * 13, -20 + Math.sin(a) * 13, 10, 0, 7); c.fill();
      }
      c.fillStyle = PAL.gold; c.beginPath(); c.arc(0, -20, 8, 0, 7); c.fill();
      break;
  }
  c.restore();
}

// ---- UI ----------------------------------------------------------------------
function wrapText(c, text, x, y, maxW, lh, maxLines = 3) {
  const words = text.split(' '); let line = '', lines = 0;
  for (const w of words) {
    if (c.measureText(line + w).width > maxW && line) {
      c.fillText(line.trim(), x, y + lines * lh); lines++; line = '';
      if (lines >= maxLines) return lines;
    }
    line += w + ' ';
  }
  if (line.trim() && lines < maxLines) { c.fillText(line.trim(), x, y + lines * lh); lines++; }
  return lines;
}

function paintBar(c, st, muted) {
  c.fillStyle = grad(c, 0, BAR_Y, 0, H, [[0, '#3a2f47'], [1, '#2b2135']]);
  c.fillRect(0, BAR_Y, W, H - BAR_Y);
  c.fillStyle = PAL.gold; c.fillRect(0, BAR_Y, W, 4);
  // verbs
  VERBS.forEach((v, i) => {
    const [x, y, w, h] = verbRect(i), active = st.verb === v.id && !st.selectedItem;
    c.fillStyle = active ? PAL.gold : '#4a3d5c'; rr(c, x, y, w, h, 12); c.fill();
    c.strokeStyle = active ? '#fff0c0' : 'rgba(247,234,210,.35)'; c.lineWidth = 2.6;
    rr(c, x, y, w, h, 12); c.stroke();
    c.fillStyle = active ? '#3a2a10' : PAL.cream;
    c.font = `bold 27px ${FONT}`; c.textAlign = 'center';
    c.fillText(v.label, x + w / 2, y + 37);
  });
  // inventory
  c.fillStyle = 'rgba(247,234,210,.75)'; c.font = `bold 17px ${FONT}`; c.textAlign = 'left';
  c.fillText(st.selectedItem ? `Use ${ITEMS[st.selectedItem].name} on… (click a thing, or another item)` : 'INVENTORY — click an item, then click where to use it', 336, BAR_Y + 26);
  for (let i = 0; i < 7; i++) {
    const [x, y, w, h] = invSlotRect(i), id = st.inv[i];
    c.fillStyle = id && st.selectedItem === id ? '#6b5636' : '#413453';
    rr(c, x, y, w, h, 13); c.fill();
    c.strokeStyle = id && st.selectedItem === id ? PAL.gold : (st.invFocus === i ? '#f7ead2' : 'rgba(247,234,210,.28)');
    c.lineWidth = id && st.selectedItem === id ? 4 : 2.4; rr(c, x, y, w, h, 13); c.stroke();
    if (id) {
      drawItemIcon(c, id, x + w / 2, y + 42, 1.05);
      c.fillStyle = PAL.cream; c.textAlign = 'center';
      const nm = ITEMS[id].name;
      let fs = 16.5;
      c.font = `bold ${fs}px ${FONT}`;
      while (c.measureText(nm).width > w - 8 && fs > 11) { fs -= 0.5; c.font = `bold ${fs}px ${FONT}`; }
      c.fillText(nm, x + w / 2, y + h - 12);
    }
  }
  // hint + mute
  for (const [rect, label] of [[hintRect(), '💡 Hint'], [muteRect(), muted ? '🔇 Sound' : '🔊 Sound']]) {
    const [x, y, w, h] = rect;
    c.fillStyle = '#4a3d5c'; rr(c, x, y, w, h, 12); c.fill();
    c.strokeStyle = 'rgba(247,234,210,.35)'; c.lineWidth = 2.6; rr(c, x, y, w, h, 12); c.stroke();
    c.fillStyle = PAL.cream; c.font = `bold 22px ${FONT}`; c.textAlign = 'center';
    c.fillText(label, x + w / 2, y + 36);
  }
  c.fillStyle = 'rgba(247,234,210,.55)'; c.font = `17px ${FONT}`; c.textAlign = 'right';
  c.fillText('WASD move · E interact · H hint', W - 16, H - 14);
}

function paintDialogue(c, st) {
  const d = st.dialogue; if (!d) return;
  const [x, y, w, h] = dlgRect(st);
  c.fillStyle = 'rgba(34,24,46,.93)'; rr(c, x, y, w, h, 18); c.fill();
  c.strokeStyle = PAL.gold; c.lineWidth = 3.4; rr(c, x, y, w, h, 18); c.stroke();
  const line = d.lines[d.idx];
  // name plate
  c.font = `bold 24px ${FONT}`;
  const nw = c.measureText(line.who).width + 44;
  c.fillStyle = line.who === 'Wren' ? PAL.gold : line.who === 'Mara' ? '#2f7d7a' : '#8a6aa8';
  rr(c, x + 24, y - 20, nw, 42, 12); c.fill();
  c.fillStyle = line.who === 'Wren' ? '#3a2a10' : '#fff';
  c.textAlign = 'center'; c.fillText(line.who, x + 24 + nw / 2, y + 9);
  // portrait medallion
  const px = x + 60, py = y + 68;
  c.save(); c.beginPath(); c.arc(px, py, 38, 0, 7); c.clip();
  c.fillStyle = '#57466e'; c.fillRect(px - 38, py - 38, 76, 76);
  if (line.who === 'Wren') drawWren(c, px, py + 96, 0.62, 1, 0, false, st.t);
  else if (line.who === 'Mara') drawMara(c, px, py + 100, 0.6, st.t);
  else if (line.who === 'Biscuit') drawCat(c, px, py + 40, 0.95, st.t, true);
  else { c.fillStyle = PAL.cream; c.font = `bold 44px ${SERIF}`; c.textAlign = 'center'; c.fillText('§', px, py + 16); }
  c.restore();
  c.strokeStyle = 'rgba(247,234,210,.6)'; c.lineWidth = 3;
  c.beginPath(); c.arc(px, py, 38, 0, 7); c.stroke();
  // text
  c.fillStyle = PAL.cream; c.font = `26px ${FONT}`; c.textAlign = 'left';
  const nChoices = d.choices && d.idx === d.lines.length - 1 ? d.choices.length : 0;
  wrapText(c, line.text, x + 120, y + 52, w - 152, 35, nChoices ? 2 : 3);
  if (nChoices) {
    d.choices.forEach((ch, i) => {
      const [cx2, cy2, cw, chh] = choiceRect(st, i);
      c.fillStyle = st.hoverChoice === i ? '#6b5636' : '#4a3d5c';
      rr(c, cx2, cy2, cw, chh, 11); c.fill();
      c.strokeStyle = st.hoverChoice === i ? PAL.gold : 'rgba(247,234,210,.4)';
      c.lineWidth = 2.6; rr(c, cx2, cy2, cw, chh, 11); c.stroke();
      c.fillStyle = PAL.cream; c.font = `bold 23px ${FONT}`; c.textAlign = 'left';
      c.fillText(`▸  ${ch.text}`, cx2 + 22, cy2 + 29);
    });
  } else {
    c.fillStyle = 'rgba(247,234,210,.65)'; c.font = `19px ${FONT}`; c.textAlign = 'right';
    c.fillText(d.idx < d.lines.length - 1 ? 'click / Space ▸' : 'click to close ✕', x + w - 26, y + 30);
  }
}

function paintLabels(c, st) {
  for (const hs of sceneHotspots(st)) {
    const isHover = st.hover === hs.id;
    if (!isHover && !(st.showLabels && (!st.labelIds || st.labelIds.includes(hs.id)))) continue;
    const [rx, ry, rw, rh] = hs.rect;
    c.strokeStyle = isHover ? '#ffe9a8' : 'rgba(255,233,168,.75)';
    c.lineWidth = isHover ? 4 : 3;
    c.setLineDash([10, 7]); rr(c, rx, ry, rw, rh, 14); c.stroke(); c.setLineDash([]);
    c.font = `bold 21px ${FONT}`;
    const tw = c.measureText(hs.name).width + 30;
    const lx = Math.max(8, Math.min(W - tw - 8, rx + rw / 2 - tw / 2));
    const ly = ry - 40 < 64 ? ry + 8 : ry - 40;
    c.fillStyle = 'rgba(34,24,46,.92)'; rr(c, lx, ly, tw, 34, 10); c.fill();
    c.strokeStyle = PAL.gold; c.lineWidth = 2.2; rr(c, lx, ly, tw, 34, 10); c.stroke();
    c.fillStyle = '#ffe9a8'; c.textAlign = 'center';
    c.fillText(hs.name, lx + tw / 2, ly + 24);
  }
}

function paintObjective(c, st) {
  c.font = `bold 22px ${FONT}`;
  const text = `⚓ ${objective(st)}`;
  const tw = c.measureText(text).width + 44;
  c.fillStyle = 'rgba(34,24,46,.88)'; rr(c, 18, 14, tw, 42, 13); c.fill();
  c.strokeStyle = 'rgba(242,185,80,.8)'; c.lineWidth = 2.4; rr(c, 18, 14, tw, 42, 13); c.stroke();
  c.fillStyle = PAL.cream; c.textAlign = 'left'; c.fillText(text, 40, 43);
}

export function paint(c, st, muted) {
  const t = st.t;
  if (st.title) paintCliff(c, st, t, 0);
  else if (st.won) paintCliff(c, st, t, 1);
  else if (st.scene === 'cottage') paintCottage(c, st, t);
  else if (st.scene === 'cliff') paintCliff(c, st, t, 0);
  else paintLamp(c, st, t);

  if (!st.title) {
    const ch = st.char, s = 0.86 + (ch.y - 428) / 106 * 0.3;
    if (st.scene === 'cliff' || st.won) { /* Mara already painted in scene */ }
    drawWren(c, ch.x, ch.y, s, ch.facing, ch.phase, ch.walking, t);
    paintLabels(c, st);
    paintObjective(c, st);
    if (st.toast && t < st.toast.until) {
      c.font = `bold 25px ${FONT}`;
      const tw = c.measureText(st.toast.text).width + 52;
      c.fillStyle = 'rgba(58,42,16,.94)'; rr(c, W / 2 - tw / 2, 66, tw, 46, 14); c.fill();
      c.strokeStyle = PAL.gold; c.lineWidth = 2.6; rr(c, W / 2 - tw / 2, 66, tw, 46, 14); c.stroke();
      c.fillStyle = '#ffe9a8'; c.textAlign = 'center';
      c.fillText(`★ ${st.toast.text}`, W / 2, 97);
    }
  }
  paintBar(c, st, muted);
  paintDialogue(c, st);

  if (st.title) {
    c.fillStyle = 'rgba(24,16,36,.38)'; c.fillRect(0, 0, W, SCENE_H);
    drawWren(c, 470, 512, 1.14, 1, 0, false, t);
    c.textAlign = 'center';
    c.fillStyle = 'rgba(34,24,46,.55)';
    c.font = `bold 92px ${SERIF}`; c.fillText('The Lantern Keeper', W / 2 + 4, 158);
    c.fillStyle = '#ffe9a8'; c.fillText('The Lantern Keeper', W / 2, 152);
    c.font = `italic 30px ${SERIF}`; c.fillStyle = PAL.cream;
    c.fillText('Relight the lighthouse before the mail boat reaches the rocks at dawn.', W / 2, 204);
    c.font = `bold 26px ${FONT}`;
    const pulse = 0.72 + 0.28 * Math.sin(t * 3);
    c.fillStyle = `rgba(255,233,168,${pulse})`;
    c.fillText('▶  Click to begin  ·  Look / Take / Use / Talk  ·  a cat holds the key', W / 2, 268);
  }
  if (st.won && !st.dialogue) {
    c.fillStyle = 'rgba(24,16,36,.30)'; c.fillRect(0, 0, W, SCENE_H);
    c.textAlign = 'center';
    c.font = `bold 76px ${SERIF}`; c.fillStyle = '#fff3d0';
    c.fillText('The Light Is Lit', W / 2, 140);
    c.font = `italic 29px ${SERIF}`; c.fillStyle = PAL.cream;
    c.fillText('The mail boat threads the Reef of Teeth, letters, medicine,', W / 2, 192);
    c.fillText('and one wedding dress safe aboard. Dawn, keeper. Well kept.', W / 2, 230);
    c.font = `bold 24px ${FONT}`; c.fillStyle = '#ffe9a8';
    c.fillText(`Solved in ${st.steps} actions · click to play again`, W / 2, 288);
  }
}

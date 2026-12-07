// Painted characters: Wren the keeper (walk cycle with leg/arm swing and facing),
// Mara the fisherwoman, and Biscuit the cat. All vector shapes, no sprites.
import { PAL } from './config.js';

function rr(c, x, y, w, h, r) {
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r); c.closePath();
}
export { rr };

/** Wren: yellow raincoat, red scarf, bob hair. (x,y) is her feet; s scales with depth. */
export function drawWren(c, x, y, s, facing, phase, walking, t) {
  const bob = walking ? Math.abs(Math.sin(phase)) * 4 : Math.sin(t * 1.6) * 1.2;
  const swing = walking ? Math.sin(phase) * 16 : 0;
  c.save(); c.translate(x, y); c.scale(s * facing, s);
  // shadow
  c.fillStyle = 'rgba(20,12,30,.35)'; c.beginPath(); c.ellipse(0, 2, 30, 8, 0, 0, 7); c.fill();
  // legs + boots
  for (const [sgn, ph] of [[1, swing], [-1, -swing]]) {
    c.strokeStyle = '#3d4a6b'; c.lineWidth = 11; c.lineCap = 'round';
    c.beginPath(); c.moveTo(sgn * 8, -52 - bob); c.lineTo(sgn * 8 + ph * 0.7, -26); c.lineTo(sgn * 8 + ph, -4); c.stroke();
    c.fillStyle = '#8a3b2e'; rr(c, sgn * 8 + ph - 4, -12, 20, 11, 5); c.fill();
  }
  // raincoat body (A-line)
  const coat = c.createLinearGradient(0, -150, 0, -40);
  coat.addColorStop(0, '#ffc95e'); coat.addColorStop(1, '#e89a2e');
  c.fillStyle = coat; c.beginPath();
  c.moveTo(-17, -148 - bob); c.quadraticCurveTo(0, -158 - bob, 17, -148 - bob);
  c.quadraticCurveTo(30, -95 - bob, 34, -46 - bob); c.quadraticCurveTo(0, -36 - bob, -34, -46 - bob);
  c.quadraticCurveTo(-30, -95 - bob, -17, -148 - bob); c.fill();
  c.strokeStyle = 'rgba(120,70,10,.55)'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(4, -146 - bob); c.lineTo(6, -44 - bob); c.stroke();
  c.fillStyle = '#7a4f35'; rr(c, -30, -84 - bob, 62, 9, 4); c.fill(); // belt
  // arms swinging opposite to legs
  for (const [sgn, ph] of [[1, -swing], [-1, swing]]) {
    c.strokeStyle = sgn > 0 ? '#f0a83a' : '#d98f26'; c.lineWidth = 12; c.lineCap = 'round';
    c.beginPath(); c.moveTo(sgn * 18, -140 - bob);
    c.quadraticCurveTo(sgn * 30, -108 - bob, sgn * 26 + ph * 0.8, -78 - bob); c.stroke();
    c.fillStyle = '#f2c49b'; c.beginPath(); c.arc(sgn * 26 + ph * 0.8, -74 - bob, 7, 0, 7); c.fill();
  }
  // scarf tails
  c.fillStyle = '#c94f42'; c.beginPath();
  c.moveTo(-14, -150 - bob); c.quadraticCurveTo(-30 - swing * 0.4, -128 - bob, -24 - swing * 0.5, -104 - bob);
  c.lineTo(-10, -108 - bob); c.quadraticCurveTo(-12, -130 - bob, -4, -146 - bob); c.fill();
  // head: hair mass behind, face toward facing, fringe on top
  c.fillStyle = '#4a2c20'; c.beginPath();
  c.arc(-3, -166 - bob, 24, 0, 7); c.fill();
  rr(c, -27, -172 - bob, 20, 34, 9); c.fill();
  c.fillStyle = '#f2c49b'; c.beginPath(); c.arc(6, -166 - bob, 19, 0, 7); c.fill();
  c.fillStyle = '#4a2c20'; c.beginPath();
  c.arc(3, -176 - bob, 20, Math.PI * 0.92, Math.PI * 2.02);
  c.quadraticCurveTo(20, -162 - bob, 12, -166 - bob);
  c.quadraticCurveTo(-2, -172 - bob, -14, -164 - bob);
  c.quadraticCurveTo(-18, -172 - bob, -16, -182 - bob); c.closePath(); c.fill();
  // face (three-quarter, toward facing)
  c.fillStyle = PAL.ink; c.beginPath(); c.arc(14, -166 - bob, 2.7, 0, 7); c.fill();
  c.strokeStyle = '#a85f3d'; c.lineWidth = 2.2; c.beginPath();
  c.arc(14, -156 - bob, 6, 0.15, Math.PI * 0.75); c.stroke();
  c.fillStyle = 'rgba(232,120,90,.55)'; c.beginPath(); c.ellipse(19, -159 - bob, 5, 3.4, 0, 0, 7); c.fill();
  // scarf ring
  c.fillStyle = '#c94f42'; rr(c, -16, -152 - bob, 36, 12, 6); c.fill();
  c.restore();
}

/** Mara the fisherwoman with lantern and fish basket. Feet at (x,y). */
export function drawMara(c, x, y, s, t) {
  const sway = Math.sin(t * 1.1) * 1.6;
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(20,12,30,.35)'; c.beginPath(); c.ellipse(0, 2, 32, 8, 0, 0, 7); c.fill();
  c.strokeStyle = '#2e3a52'; c.lineWidth = 12; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-9, -56); c.lineTo(-11, -4); c.moveTo(11, -56); c.lineTo(14, -4); c.stroke();
  c.fillStyle = '#333'; rr(c, -22, -12, 22, 11, 5); c.fill(); rr(c, 4, -12, 22, 11, 5); c.fill();
  const coat = c.createLinearGradient(0, -155, 0, -45);
  coat.addColorStop(0, '#2f7d7a'); coat.addColorStop(1, '#1f5a58');
  c.fillStyle = coat; c.beginPath();
  c.moveTo(-19, -150); c.quadraticCurveTo(0, -160, 19, -150);
  c.quadraticCurveTo(33, -95, 36, -46); c.quadraticCurveTo(0, -36, -36, -46);
  c.quadraticCurveTo(-33, -95, -19, -150); c.fill();
  // arm holding lantern out toward the sea (left)
  c.strokeStyle = '#276b68'; c.lineWidth = 12;
  c.beginPath(); c.moveTo(-18, -140); c.quadraticCurveTo(-42, -118, -46, -92 + sway); c.stroke();
  const lx = -46, ly = -78 + sway;
  const glow = c.createRadialGradient(lx, ly, 2, lx, ly, 66);
  glow.addColorStop(0, 'rgba(255,205,110,.85)'); glow.addColorStop(1, 'rgba(255,205,110,0)');
  c.fillStyle = glow; c.beginPath(); c.arc(lx, ly, 66, 0, 7); c.fill();
  c.strokeStyle = '#3a2c20'; c.lineWidth = 3; c.beginPath(); c.moveTo(lx, ly - 22); c.lineTo(lx, ly - 12); c.stroke();
  c.fillStyle = '#3a2c20'; rr(c, lx - 11, ly - 14, 22, 30, 4); c.fill();
  c.fillStyle = '#ffd98a'; rr(c, lx - 7, ly - 9, 14, 20, 3); c.fill();
  // other arm + basket of fish
  c.strokeStyle = '#1f5a58'; c.lineWidth = 12;
  c.beginPath(); c.moveTo(18, -140); c.quadraticCurveTo(36, -112, 34, -84); c.stroke();
  c.fillStyle = '#a8763e'; c.beginPath();
  c.moveTo(16, -84); c.lineTo(56, -84); c.lineTo(50, -44); c.lineTo(22, -44); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(90,55,20,.6)'; c.lineWidth = 2.4;
  for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(18 + i * 2, -76 + i * 9); c.lineTo(54 - i * 2, -76 + i * 9); c.stroke(); }
  c.fillStyle = '#9fc3d8'; c.beginPath(); c.ellipse(36, -86, 15, 6, -0.4, 0, 7); c.fill();
  c.beginPath(); c.moveTo(48, -90); c.lineTo(58, -97); c.lineTo(57, -83); c.closePath(); c.fill();
  // head, grey bun, sou'wester hat
  c.fillStyle = '#e8b48c'; c.beginPath(); c.arc(0, -170, 20, 0, 7); c.fill();
  c.fillStyle = '#cfd4d8'; c.beginPath(); c.arc(-16, -182, 9, 0, 7); c.fill();
  c.fillStyle = '#e8b93a'; c.beginPath(); c.ellipse(0, -184, 30, 9, 0, 0, 7); c.fill();
  c.beginPath(); c.arc(0, -186, 19, Math.PI, 0); c.fill();
  c.fillStyle = PAL.ink; c.beginPath(); c.arc(-7, -169, 2.4, 0, 7); c.arc(8, -169, 2.4, 0, 7); c.fill();
  c.strokeStyle = '#a85f3d'; c.lineWidth = 2.2; c.beginPath(); c.arc(0, -160, 7, 0.2, Math.PI - 0.2); c.stroke();
  c.restore();
}

/** Biscuit the cat, sitting. (x,y) = base centre. blink 0..1, tailPhase for tail sway. */
export function drawCat(c, x, y, s, t, happy = false) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(20,12,30,.3)'; c.beginPath(); c.ellipse(0, 2, 26, 6, 0, 0, 7); c.fill();
  // tail
  c.strokeStyle = '#d97e36'; c.lineWidth = 8; c.lineCap = 'round';
  c.beginPath(); c.moveTo(16, -8);
  c.quadraticCurveTo(38, -14, 36 + Math.sin(t * 2.2) * 5, -38); c.stroke();
  c.strokeStyle = '#a8551f'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(33, -30); c.lineTo(39, -28); c.stroke();
  // body
  const fur = c.createLinearGradient(0, -58, 0, 0);
  fur.addColorStop(0, '#eda04e'); fur.addColorStop(1, '#d97e36');
  c.fillStyle = fur; c.beginPath();
  c.moveTo(-20, 0); c.quadraticCurveTo(-24, -40, -10, -52); c.quadraticCurveTo(0, -58, 10, -52);
  c.quadraticCurveTo(24, -40, 20, 0); c.closePath(); c.fill();
  c.fillStyle = '#f7e3c2'; c.beginPath(); c.ellipse(0, -20, 10, 17, 0, 0, 7); c.fill();
  c.strokeStyle = 'rgba(168,85,31,.7)'; c.lineWidth = 3;
  for (const yy of [-46, -38]) { c.beginPath(); c.moveTo(-15, yy); c.quadraticCurveTo(0, yy + 5, 15, yy); c.stroke(); }
  // front paws
  c.fillStyle = '#eda04e'; rr(c, -13, -8, 10, 9, 4); c.fill(); rr(c, 3, -8, 10, 9, 4); c.fill();
  // head + ears
  c.fillStyle = '#eda04e';
  for (const sgn of [-1, 1]) {
    c.beginPath(); c.moveTo(sgn * 15, -72); c.lineTo(sgn * 19, -92); c.lineTo(sgn * 4, -82); c.closePath(); c.fill();
    c.fillStyle = '#f2a7a0'; c.beginPath();
    c.moveTo(sgn * 13, -75); c.lineTo(sgn * 16, -87); c.lineTo(sgn * 7, -80); c.closePath(); c.fill();
    c.fillStyle = '#eda04e';
  }
  c.beginPath(); c.arc(0, -68, 19, 0, 7); c.fill();
  c.fillStyle = '#f7e3c2'; c.beginPath(); c.ellipse(0, -60, 10, 7, 0, 0, 7); c.fill();
  const blink = (t % 3.7) > 3.55 && !happy;
  c.strokeStyle = PAL.ink; c.lineWidth = 2.6; c.lineCap = 'round';
  for (const sgn of [-1, 1]) {
    c.beginPath();
    if (blink || happy) { c.arc(sgn * 8, -70, 4.4, Math.PI * 1.1, Math.PI * 1.9); }
    else { c.fillStyle = '#2e5a3a'; c.arc(sgn * 8, -70, 3.4, 0, 7); c.fill(); c.beginPath(); }
    c.stroke();
  }
  c.fillStyle = '#c94f6b'; c.beginPath(); c.moveTo(-3, -63); c.lineTo(3, -63); c.lineTo(0, -59); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(60,40,30,.65)'; c.lineWidth = 1.6;
  for (const sgn of [-1, 1]) for (const dy of [-2, 2]) {
    c.beginPath(); c.moveTo(sgn * 9, -61 + dy); c.lineTo(sgn * 24, -63 + dy * 2); c.stroke();
  }
  c.restore();
}

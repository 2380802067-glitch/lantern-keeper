// The Lantern Keeper — a point-and-click adventure. Wren must relight the cliff
// lighthouse before the storm-tossed mail boat arrives at dawn: bribe the cat,
// unlock the oil shed, soak the wick, free the crank, strike the match.
// Vanilla JS on one canvas; no libraries, no assets, no network.
import { W, H } from './config.js';
import { freshState } from './world.js';
import { paint } from './render.js';
import { attachInput } from './input.js';
import { say } from './dialogue.js';
import { applyShot } from './shots.js';
import { sfx } from './sound.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
let st = freshState();
let muted = false;
let pollKeys = () => {};

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const shotMode = shot ? applyShot(st, shot) : false;

const SPAWNS = { cottage: [640, 502], cliff: [220, 506], lamp: [300, 514] };
function bind() {
  pollKeys = attachInput(canvas, st, {
    goto(scene) {
      st.scene = scene;
      const [x, y] = SPAWNS[scene];
      Object.assign(st.char, { x, y, tx: x, ty: y, pending: null, walking: false });
      sfx.whoosh();
      status.textContent = `Scene: ${scene}`;
    },
    win() {
      // lamp lit in the lamp room; play the payoff lines, then dawn outside
      say(st, [
        { who: 'Wren', text: 'Catch… catch… YES. Burn, you beautiful thing.' },
        { who: 'Wren', text: 'And out on the water — a answering light. The mail boat sees us. She’s turning for the channel!' },
      ]);
      st.pendingWin = true;
    },
    intro() {
      say(st, [
        { who: 'Wren', text: 'The lamp’s out, the storm’s up, and the mail boat is due at dawn. Keeper’s work, Wren.' },
        { who: 'Wren', text: 'Matches and sardines in the cottage first. Then I negotiate with Biscuit.' },
      ]);
      status.textContent = 'The Lantern Keeper: relight the lighthouse before dawn.';
    },
    restart() {
      const keepT = st.t;
      st = freshState(); st.t = keepT; st.title = false;
      bind();
    },
    setMuted(m) { muted = m; },
  });
}
bind();

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
  canvas.width = Math.floor(W * scale * dpr);
  canvas.height = Math.floor(H * scale * dpr);
}
window.addEventListener('resize', resize);
resize();

let last = performance.now(), stepSnd = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shotMode) {
    st.t += dt;
    pollKeys(dt);
    // walk toward click target, then fire the pending interaction
    const ch = st.char, dx = ch.tx - ch.x, dy = ch.ty - ch.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 6 && !st.dialogue) {
      const sp = 330 * dt;
      ch.x += dx / dist * Math.min(sp, dist);
      ch.y += dy / dist * Math.min(sp, dist);
      if (Math.abs(dx) > 4) ch.facing = dx > 0 ? 1 : -1;
      ch.walking = true; ch.phase += dt * 11;
      stepSnd -= dt;
      if (stepSnd <= 0) { sfx.step(); stepSnd = 0.34; }
    } else {
      if (!pollKeys.walking) ch.walking = ch.walking && dist > 6;
      if (dist <= 6) {
        ch.walking = false;
        if (ch.pending && !st.dialogue) { const p = ch.pending; ch.pending = null; p(); }
      }
    }
    if (st.pendingWin && !st.dialogue) {
      st.pendingWin = false; st.won = true; st.scene = 'cliff';
      Object.assign(st.char, { x: 560, y: 516, tx: 560, ty: 516, facing: -1, pending: null });
      say(st, [{ who: 'Mara', text: 'There she goes, safe past the Reef of Teeth. Fine work, keeper — dawn suits you.' }]);
      sfx.chime();
      status.textContent = 'The light is lit. The mail boat is safe. You win.';
    }
  }
  const sx = canvas.width / W, sy = canvas.height / H;
  ctx.setTransform(sx, 0, 0, sy, 0, 0);
  paint(ctx, st, muted);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

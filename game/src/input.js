// Pointer + keyboard input. Clicking a hotspot walks Wren to its stand point,
// then applies the chosen verb (or the selected inventory item). Clicking the
// floor just walks. Verbs, inventory, hint and sound live in the bottom bar.
import { W, H, SCENE_H, VERBS, ITEMS } from './config.js';
import { hotspotAt, sceneHotspots, clampWalk, interact, combine, hint } from './world.js';
import { verbRect, invSlotRect, hintRect, muteRect, choiceRect } from './render.js';
import { advance, choose, closeDialogue, say } from './dialogue.js';
import { sfx, pokeAudio, toggleMute } from './sound.js';

const inRect = (x, y, [rx, ry, rw, rh]) => x >= rx && x <= rx + rw && y >= ry && y <= ry + rh;

export function makeApi(st, hooks) {
  return {
    say: (lines, choices) => say(st, lines, choices),
    toast: text => { st.toast = { text, until: st.t + 3.2 }; },
    sfx: name => sfx[name]?.(),
    goto: scene => hooks.goto(scene),
    win: () => hooks.win(),
  };
}

export function attachInput(canvas, st, hooks) {
  const api = makeApi(st, hooks);
  const toGame = e => {
    const r = canvas.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H];
  };

  function walkTo(x, y, pending = null) {
    const [cx, cy] = clampWalk(x, y);
    st.char.tx = cx; st.char.ty = cy; st.char.pending = pending;
  }
  function useHotspot(hs) {
    const item = st.selectedItem;
    walkTo(hs.stand[0], hs.stand[1], () => {
      if (item) { interact(st, hs, 'use', item, api); if (st.selectedItem === item && !st.inv.includes(item)) st.selectedItem = null; }
      else interact(st, hs, st.verb, null, api);
    });
  }

  canvas.addEventListener('pointermove', e => {
    const [x, y] = toGame(e);
    st.hover = y < SCENE_H && !st.title ? (hotspotAt(st, x, y)?.id ?? null) : null;
    st.hoverChoice = -1;
    if (st.dialogue?.choices && st.dialogue.idx === st.dialogue.lines.length - 1) {
      st.dialogue.choices.forEach((_, i) => { if (inRect(x, y, choiceRect(st, i))) st.hoverChoice = i; });
    }
    canvas.style.cursor = st.hover || st.hoverChoice >= 0 || y >= SCENE_H ? 'pointer' : 'default';
  });

  canvas.addEventListener('pointerdown', e => {
    pokeAudio();
    const [x, y] = toGame(e);
    if (st.title) { st.title = false; sfx.chime(); hooks.intro(); return; }
    if (st.won && !st.dialogue) { hooks.restart(); return; }

    // dialogue choices first, then advance
    if (st.dialogue) {
      const d = st.dialogue;
      if (d.choices && d.idx === d.lines.length - 1) {
        for (let i = 0; i < d.choices.length; i++) {
          if (inRect(x, y, choiceRect(st, i))) { sfx.click(); choose(st, i); return; }
        }
        return;
      }
      sfx.click(); advance(st); return;
    }

    if (y >= SCENE_H) { // bottom bar
      for (let i = 0; i < VERBS.length; i++) {
        if (inRect(x, y, verbRect(i))) { st.verb = VERBS[i].id; st.selectedItem = null; sfx.click(); return; }
      }
      for (let i = 0; i < 7; i++) {
        if (!inRect(x, y, invSlotRect(i))) continue;
        const id = st.inv[i];
        if (!id) return;
        sfx.click();
        if (st.selectedItem && st.selectedItem !== id) { combine(st, st.selectedItem, id, api); return; }
        if (st.selectedItem === id) { // second click: examine
          st.selectedItem = null;
          say(st, [{ who: 'Wren', text: `${ITEMS[id].name}: ${ITEMS[id].blurb}` }]);
          return;
        }
        st.selectedItem = id; st.invFocus = i;
        return;
      }
      if (inRect(x, y, hintRect())) { sfx.click(); say(st, [{ who: 'Wren', text: hint(st).replace(/^Wren: /, '') }]); return; }
      if (inRect(x, y, muteRect())) { hooks.setMuted(toggleMute()); return; }
      return;
    }

    const hs = hotspotAt(st, x, y);
    if (hs) { sfx.click(); useHotspot(hs); }
    else { st.selectedItem = st.selectedItem; walkTo(x, Math.max(y, 440)); }
  });

  const keys = new Set();
  window.addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    pokeAudio();
    if (st.title && (k === ' ' || k === 'enter')) { st.title = false; hooks.intro(); return; }
    if (k === 'escape') { closeDialogue(st); st.selectedItem = null; return; }
    if ((k === ' ' || k === 'enter') && st.dialogue) { e.preventDefault(); advance(st); return; }
    if (st.dialogue?.choices && ['1', '2', '3', '4'].includes(k)) { choose(st, Number(k) - 1); return; }
    if (k === 'h' && !st.dialogue) { say(st, [{ who: 'Wren', text: hint(st).replace(/^Wren: /, '') }]); return; }
    if (k === 'i') {
      if (st.inv.length) {
        st.invFocus = (st.invFocus + 1) % st.inv.length;
        st.selectedItem = st.inv[st.invFocus];
      }
      return;
    }
    if (k === 'e' && !st.dialogue && !st.title) {
      let best = null, bd = 1e9;
      for (const hs of sceneHotspots(st)) {
        const d = Math.hypot(hs.stand[0] - st.char.x, hs.stand[1] - st.char.y);
        if (d < bd) { bd = d; best = hs; }
      }
      if (best) { if (!st.selectedItem) st.verb = best.smart; useHotspot(best); }
      return;
    }
    const verbIdx = ['l', 't', 'u', 'k'].indexOf(k);
    if (verbIdx >= 0) { st.verb = VERBS[verbIdx].id; st.selectedItem = null; return; }
    keys.add(k);
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  });
  window.addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));

  // per-frame: keyboard walking overrides click target
  return function pollKeys(dt) {
    if (st.title || st.dialogue) return;
    let dx = 0, dy = 0;
    if (keys.has('a') || keys.has('arrowleft')) dx -= 1;
    if (keys.has('d') || keys.has('arrowright')) dx += 1;
    if (keys.has('w') || keys.has('arrowup')) dy -= 1;
    if (keys.has('s') || keys.has('arrowdown')) dy += 1;
    if (!dx && !dy) return;
    const sp = 300 * dt, [nx, ny] = clampWalk(st.char.x + dx * sp, st.char.y + dy * sp * 0.55);
    st.char.x = nx; st.char.y = ny; st.char.tx = nx; st.char.ty = ny;
    st.char.pending = null;
    if (dx) st.char.facing = dx > 0 ? 1 : -1;
    st.char.walking = true; st.char.phase += dt * 11;
  };
}

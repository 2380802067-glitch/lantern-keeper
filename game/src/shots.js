// Deterministic screenshot staging behind ?shot=cover|cottage|lamp|ending.
// Each shot sets up a real mid-game state (scene, inventory, flags, dialogue,
// hotspot labels) and freezes the clock, so the frame is exactly what a player
// sees at that moment of the puzzle chain.
import { give } from './world.js';
import { say } from './dialogue.js';

export function applyShot(st, name) {
  st.title = false;
  st.showLabels = true;
  st.t = 12.4;
  const place = (scene, x, y, facing = 1) => {
    st.scene = scene;
    Object.assign(st.char, { x, y, tx: x, ty: y, facing, walking: false, phase: 0, pending: null });
  };
  switch (name) {
    case 'cover': // cliff path: Mara, Biscuit, the dark lamp, two items in hand
      place('cliff', 1006, 518, -1);
      st.labelIds = ['mara', 'cat', 'shed'];
      st.flags.metMara = true;
      give(st, 'matches'); give(st, 'sardines');
      st.selectedItem = 'sardines'; st.verb = 'use';
      say(st, [{ who: 'Mara', text: 'Biscuit’s sitting on the shed key, love. Feed him those sardines and he’ll move — then oil, wick, crank, flame.' }]);
      return true;
    case 'cottage': // pantry shelf, drawer, stove, logbook — the hunt begins
      place('cottage', 1012, 512, -1);
      st.labelIds = ['shelf', 'drawer', 'logbook'];
      give(st, 'matches');
      st.verb = 'take';
      say(st, [{ who: 'Wren', text: 'Matches in the drawer, sardines on the shelf — and the logbook says the boat carries a wedding dress…' }]);
      return true;
    case 'lamp': // lamp room: wick fitted, crank still jammed, wrench ready
      place('lamp', 1062, 518, -1);
      st.labelIds = ['lampLens', 'reservoir', 'crank'];
      st.flags = { metMara: true, catFed: true, shedOpen: true, shedLooted: true, wickFitted: true };
      give(st, 'matches'); give(st, 'wrench'); give(st, 'oil');
      st.selectedItem = 'wrench'; st.verb = 'use';
      say(st, [{ who: 'Wren', text: 'Wick fitted and drinking oil. Now the crank — rusted solid. Wrench, do your worst.' }]);
      return true;
    case 'ending': // dawn, beam turning, mail boat safe past the rocks
      place('cliff', 982, 518, -1);
      st.flags = { metMara: true, catFed: true, shedOpen: true, shedLooted: true, wickFitted: true, crankFree: true, crankTurned: true, lampLit: true };
      st.won = true; st.steps = 14;
      give(st, 'matches'); give(st, 'wrench');
      st.showLabels = false;
      say(st, [{ who: 'Mara', text: 'There she goes, safe past the Reef of Teeth. Fine work, keeper — dawn suits you.' }]);
      return true;
    default:
      return false;
  }
}

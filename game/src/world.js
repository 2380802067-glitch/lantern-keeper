// World data and puzzle logic for The Lantern Keeper.
// Chain: matches+sardines (cottage) -> feed Biscuit the cat -> brass key ->
// unlock oil shed -> oil can + wrench + dry wick -> combine wick+oil ->
// lamp room: fit oiled wick, wrench the jammed crank, turn it, light with matches.
import { WALK } from './config.js';

export function freshState() {
  return {
    scene: 'cottage', title: true, won: false, t: 0,
    flags: {}, inv: [], verb: 'look', selectedItem: null,
    hover: null, showLabels: false, dialogue: null, toast: null,
    char: { x: 640, y: 502, tx: 640, ty: 502, facing: 1, phase: 0, walking: false, pending: null },
    invFocus: -1, steps: 0,
  };
}
export const has = (st, id) => st.inv.includes(id);
export function give(st, id) { if (!has(st, id)) st.inv.push(id); }
export function takeAway(st, id) {
  st.inv = st.inv.filter(i => i !== id);
  if (st.selectedItem === id) st.selectedItem = null;
}

export function objective(st) {
  const f = st.flags;
  if (st.won) return 'The light is lit. The mail boat is safe.';
  if (f.lampLit) return 'The lamp is lit — watch for the mail boat!';
  if (f.wickFitted && f.crankFree && f.crankTurned) return 'Light the wick with the matches!';
  if (f.wickFitted && f.crankFree) return 'Turn the crank to raise the lamp.';
  if (f.wickFitted) return 'Free the jammed crank — something heavy?';
  if (has(st, 'oiledwick')) return 'Fit the oiled wick into the lamp.';
  if (has(st, 'wick') && has(st, 'oil')) return 'Soak the wick in oil (use one on the other).';
  if (f.shedOpen) return 'Gather what the lamp needs from the shed.';
  if (has(st, 'key')) return 'Unlock the oil shed by the lighthouse.';
  if (f.catFed) return 'Biscuit dropped something shiny…';
  if (has(st, 'sardines')) return 'Biscuit the cat guards the shed key. Bribe him.';
  return 'Relight the lighthouse before the mail boat arrives at dawn.';
}

export function hint(st) {
  const f = st.flags;
  if (!has(st, 'matches') && !f.lampLit) return 'Wren: “Drawer in the cottage. Matches first — everything else is dark without them.”';
  if (!has(st, 'sardines') && !f.catFed) return 'Wren: “Sardines on the cottage shelf. Biscuit would trade his soul for those. Or a key.”';
  if (!f.catFed) return 'Wren: “Select the sardine tin, then click Biscuit on the bench outside.”';
  if (!has(st, 'key') && !f.shedOpen) return 'Wren: “The brass key is on the bench where Biscuit was sitting. Take it.”';
  if (!f.shedOpen) return 'Wren: “Select the brass key and click the oil shed, right of the garden.”';
  if (!has(st, 'oiledwick') && !f.wickFitted) return 'Wren: “Take the oil can, wrench and wick from the shed. Then use the oil on the wick.”';
  if (!f.wickFitted) return 'Wren: “Up the lighthouse stairs. Use the oiled wick on the great lamp.”';
  if (!f.crankFree) return 'Wren: “The crank is rusted solid. The wrench, on the crank wheel.”';
  if (!f.crankTurned) return 'Wren: “Now turn the crank — Use it, properly, with both hands.”';
  if (!f.lampLit) return 'Wren: “Matches. Wick. Dawn is coming — light it!”';
  return 'Wren: “She’s lit. Watch the water.”';
}

// Hotspots: rect in scene coords, stand = where Wren walks to, smart = default verb.
export const HOTSPOTS = {
  cottage: [
    { id: 'window', name: 'Storm window', rect: [110, 64, 230, 196], stand: [225, 486], smart: 'look' },
    { id: 'shelf', name: 'Pantry shelf', rect: [412, 84, 316, 96], stand: [560, 486], smart: 'take' },
    { id: 'drawer', name: 'Kitchen drawer', rect: [424, 296, 272, 158], stand: [560, 510], smart: 'take' },
    { id: 'stove', name: 'Wood stove', rect: [52, 292, 232, 190], stand: [240, 512], smart: 'look' },
    { id: 'logbook', name: "Keeper's logbook", rect: [836, 292, 150, 66], stand: [900, 500], smart: 'look' },
    { id: 'table', name: 'Kitchen table', rect: [752, 356, 312, 112], stand: [900, 516], smart: 'look' },
    { id: 'basket', name: "Biscuit's basket", rect: [300, 442, 168, 76], stand: [384, 522], smart: 'look' },
    { id: 'doorOut', name: 'Door to the cliff path', rect: [1112, 132, 140, 348], stand: [1150, 500], smart: 'use', exit: 'cliff' },
  ],
  cliff: [
    { id: 'sea', name: 'The storm sea', rect: [150, 128, 470, 96], stand: [380, 486], smart: 'look' },
    { id: 'mara', name: 'Mara the fisherwoman', rect: [300, 292, 150, 196], stand: [470, 506], smart: 'talk' },
    { id: 'cat', name: 'Biscuit the cat', rect: [516, 356, 236, 128], stand: [634, 516], smart: 'talk' },
    { id: 'garden', name: 'Sea-thrift garden', rect: [768, 410, 216, 96], stand: [872, 522], smart: 'take' },
    { id: 'shed', name: 'Oil shed', rect: [996, 262, 150, 218], stand: [1062, 512], smart: 'use' },
    { id: 'lampTop', name: 'The dark lamp', rect: [1088, 26, 178, 140], stand: [1120, 500], smart: 'look' },
    { id: 'doorIn', name: "Keeper's cottage", rect: [44, 216, 150, 262], stand: [150, 504], smart: 'use', exit: 'cottage' },
    { id: 'doorLamp', name: 'Lighthouse door', rect: [1152, 300, 118, 190], stand: [1186, 512], smart: 'use', exit: 'lamp' },
  ],
  lamp: [
    { id: 'lampLens', name: 'The great lamp', rect: [506, 52, 268, 268], stand: [640, 512], smart: 'use' },
    { id: 'reservoir', name: 'Oil reservoir', rect: [552, 322, 176, 84], stand: [640, 522], smart: 'look' },
    { id: 'crank', name: 'Crank wheel', rect: [842, 322, 168, 168], stand: [918, 522], smart: 'use' },
    { id: 'lampWindow', name: 'Lamp-room window', rect: [72, 72, 312, 232], stand: [230, 506], smart: 'look' },
    { id: 'charts', name: 'Charts & tools', rect: [1016, 168, 212, 240], stand: [1108, 516], smart: 'look' },
    { id: 'stairs', name: 'Stairs down', rect: [56, 372, 196, 140], stand: [160, 516], smart: 'use', exit: 'cliff' },
  ],
};
export const sceneHotspots = st => HOTSPOTS[st.scene];
export function hotspotAt(st, x, y) {
  const list = sceneHotspots(st);
  for (let i = list.length - 1; i >= 0; i--) {
    const [rx, ry, rw, rh] = list[i].rect;
    if (x >= rx && x <= rx + rw && y >= ry && y <= ry + rh) return list[i];
  }
  return null;
}
export const clampWalk = (x, y) => [
  Math.max(WALK.x0, Math.min(WALK.x1, x)),
  Math.max(WALK.y0, Math.min(WALK.y1, y)),
];

// ---- dialogue scripts -------------------------------------------------------
const L = (who, text) => ({ who, text });
export function maraTalk(st, api) {
  const f = st.flags;
  if (!f.metMara) {
    f.metMara = true;
    api.say([L('Mara', 'Evening, keeper. Or is it morning? Storm’s eaten the difference.'),
             L('Wren', 'Mara! The lamp’s gone out and the mail boat’s due at dawn.'),
             L('Mara', 'Then you’ll want oil, a wick, and that crank turning. All in the shed, love.')],
      [{ text: 'The shed is locked.', reply: [L('Mara', 'Aye. And Biscuit’s been sitting on the brass key all night, smug as a tax man.'),
                                              L('Mara', 'Feed him something fishy and he’ll move. Sardines, if your shelf still has a tin.')] },
       { text: 'Will the boat make it?', reply: [L('Mara', 'With your light burning? She’ll thread the rocks like a needle. Without it…'),
                                                 L('Mara', '…let’s not finish that sentence. Go on, keeper.')] },
       { text: 'Nice lantern.', reply: [L('Mara', 'It’s no lighthouse, but it keeps my boots honest. Yours is the light that matters tonight.')] }]);
  } else if (f.catFed && !f.shedOpen) {
    api.say([L('Mara', 'Ha! Sardines win again. That key’s yours now — shed’s by the garden.')]);
  } else if (st.won) {
    api.say([L('Mara', 'There she goes, safe past the rocks. Fine work, keeper.')]);
  } else {
    api.say([L('Mara', 'Oil, wick, crank, flame — in that order, and mind Biscuit. Dawn won’t wait.')],
      [{ text: 'Any advice?', reply: [L('Mara', 'Soak the wick before you fit it. A dry wick just smokes and sulks.')] },
       { text: 'Back to work.', reply: [L('Wren', 'Back to work.')] }]);
  }
}

// ---- interaction logic ------------------------------------------------------
// api: { say(lines, choices?), toast(text), sfx(name), goto(scene), win() }
export function interact(st, hs, verb, itemId, api) {
  const f = st.flags, id = hs.id;
  const say = (who, text) => api.say([L(who, text)]);
  st.steps++;

  if (itemId) return useItemOn(st, hs, itemId, api);

  if (hs.exit && (verb === 'use' || verb === 'take')) return api.goto(hs.exit);

  switch (id) {
    case 'window': return say('Wren', 'Rain like thrown gravel. Somewhere out there, the mail boat is feeling for the rocks.');
    case 'shelf':
      if (verb === 'take' && !f.tookSardines) { f.tookSardines = true; give(st, 'sardines'); api.sfx('pickup'); api.toast('Took the sardine tin'); return say('Wren', 'Sardines in oil. Biscuit’s one true weakness.'); }
      return say('Wren', f.tookSardines ? 'Pickles, tea, and a jar labelled “do not”. The essentials.' : 'Pantry shelf: pickles, tea… and a tin of sardines.');
    case 'drawer':
      if (verb === 'take' && !f.tookMatches) { f.tookMatches = true; give(st, 'matches'); api.sfx('pickup'); api.toast('Took the matches'); return say('Wren', 'Storm matches, dry as a sermon. Good.'); }
      return say('Wren', f.tookMatches ? 'String, buttons, one brave candle stub.' : 'The kitchen drawer. Matches live here, if I remember right.');
    case 'stove': return say('Wren', verb === 'talk' ? 'It crackles. I choose to hear encouragement.' : 'The stove ticks as it cools. No time for tea — the lamp first.');
    case 'logbook': return api.say([L('Logbook', '“Wind NE, rising. Lamp trimmed. Mail boat due dawn — she carries letters, medicine, and my sister’s wedding dress.”'),
                                    L('Wren', 'No pressure, then.')]);
    case 'table': return say('Wren', 'Two mugs, one chair pulled out. Mara was here earlier, or hope was.');
    case 'basket': return say('Wren', 'Biscuit’s basket, still warm, still empty. He’s out guarding something, the little extortionist.');
    case 'doorOut': return api.goto('cliff');
    case 'sea': return say('Wren', 'Whitecaps to the horizon. No boat yet — I still have time, if I stop narrating.');
    case 'mara':
      if (verb === 'talk' || verb === 'look') return maraTalk(st, api);
      return say('Mara', 'Hands off the merchandise, keeper.');
    case 'cat':
      if (f.catFed && !has(st, 'key') && !f.shedOpen) {
        give(st, 'key'); api.sfx('pickup'); api.toast('Took the brass key');
        return api.say([L('Wren', 'The brass key, warm and slightly fishy. Thank you, Biscuit.'), L('Biscuit', 'Mrrp.')]);
      }
      if (verb === 'talk') { api.sfx('meow'); return api.say([L('Wren', 'Biscuit. The key. Please.'), L('Biscuit', 'Mrrrow. (Translation: the price is sardines.)')]); }
      if (verb === 'take') { api.sfx('deny'); return say('Wren', 'He has claws and seniority. Negotiation it is.'); }
      return say('Wren', f.catFed ? 'Biscuit, post-sardines, glowing with virtue.' : 'Biscuit the lighthouse cat, sitting very deliberately on something brass.');
    case 'garden':
      if (verb === 'take' && !f.tookFlower) { f.tookFlower = true; give(st, 'flower'); api.sfx('pickup'); api.toast('Picked sea thrift'); return say('Wren', 'Sea thrift. For luck — or for Mara, who pretends not to like flowers.'); }
      return say('Wren', 'Sea thrift and salt grass, holding the cliff together out of stubbornness.');
    case 'shed':
      if (!f.shedOpen) { api.sfx('deny'); return say('Wren', 'Locked. Brass padlock, and Biscuit has the key. Of course he does.'); }
      if (!f.shedLooted) {
        f.shedLooted = true; give(st, 'oil'); give(st, 'wrench'); give(st, 'wick'); api.sfx('pickup');
        api.toast('Took oil can, wrench & wick');
        return api.say([L('Wren', 'Oil can, wrench, and a fresh wick. The whole liturgy.'), L('Wren', 'Soak the wick in oil first — use one on the other.')]);
      }
      return say('Wren', 'Rope, tar, spare glass. Nothing else the lamp wants.');
    case 'lampTop': return say('Wren', f.lampLit ? 'There she burns. Steady as a heartbeat.' : 'Dark. A lighthouse with no light is just a tall apology.');
    case 'doorIn': return api.goto('cottage');
    case 'doorLamp': return api.goto('lamp');
    case 'lampLens':
      if (f.lampLit) return say('Wren', 'Burning bright and turning true. Now — the boat.');
      if (verb === 'use' && f.wickFitted && f.crankTurned) return say('Wren', 'It wants a flame. Matches, Wren. You have matches.');
      return say('Wren', f.wickFitted ? 'Wick fitted, reservoir full. It needs the crank turned, then a flame.'
                                      : 'The great lens, cold and dark. It wants an oiled wick before anything else.');
    case 'reservoir': return say('Wren', f.wickFitted ? 'Oil at the line, wick drinking nicely.' : 'The reservoir is bone dry. The oil goes on the wick first, then in here.');
    case 'crank':
      if (f.crankTurned) return say('Wren', 'The lamp carriage is raised and turning. Beautiful machinery.');
      if (!f.crankFree) { api.sfx('deny'); return say('Wren', 'Rusted solid. It needs the wrench before it needs my optimism.'); }
      if (verb === 'use' || verb === 'take') {
        f.crankTurned = true; api.sfx('crank'); api.toast('The lamp carriage rises');
        return api.say([L('Wren', 'One… two… there! The carriage rises, the lens begins its slow turn.'), L('Wren', 'Now the flame. Matches out.')]);
      }
      return say('Wren', 'The crank raises the lamp and winds the rotation. Freed, at last — turn it.');
    case 'lampWindow': return say('Wren', 'The whole storm, framed. And far out — is that a light? Not yet. Hurry.');
    case 'charts': return api.say([L('Chart', '“Reef of Teeth. Wreck of the Amity, 1911. Keep the light, keeper.”'), L('Wren', 'Keeping it. Keeping it. Almost keeping it.')]);
    case 'stairs': return api.goto('cliff');
    default: return say('Wren', 'Nothing to do there but admire it.');
  }
}

function useItemOn(st, hs, itemId, api) {
  const f = st.flags;
  const say = (who, text) => api.say([L(who, text)]);
  const deny = text => { api.sfx('deny'); say('Wren', text); };

  if (itemId === 'sardines' && hs.id === 'cat') {
    if (f.catFed) return deny('He’s had his tribute. Any more and he’ll unionise.');
    f.catFed = true; takeAway(st, 'sardines'); api.sfx('meow'); api.toast('Biscuit is bribed');
    return api.say([L('Wren', 'One tin of sardines, Your Majesty.'), L('Biscuit', 'Mrrrow!'),
                    L('Wren', 'And he vacates the bench — leaving a brass key behind. Take it, Wren.')]);
  }
  if (itemId === 'key' && hs.id === 'shed') {
    if (f.shedOpen) return deny('Already open. The smell of tar says so.');
    f.shedOpen = true; takeAway(st, 'key'); api.sfx('unlock'); api.toast('The oil shed is open');
    return say('Wren', 'Click. Oil, tools, and destiny — in that order. Open the shed and take what the lamp needs.');
  }
  if (itemId === 'flower' && hs.id === 'mara') {
    takeAway(st, 'flower'); api.sfx('chime');
    return api.say([L('Wren', 'For luck, Mara.'), L('Mara', '…Sea thrift. My mother planted that patch. Thank you, keeper. Now go light my sky.')]);
  }
  if (itemId === 'oiledwick' && (hs.id === 'lampLens' || hs.id === 'reservoir')) {
    if (f.wickFitted) return deny('The wick is already fitted and drinking.');
    f.wickFitted = true; takeAway(st, 'oiledwick'); api.sfx('pickup'); api.toast('Wick fitted, reservoir filled');
    return api.say([L('Wren', 'Wick in, trimmed, reservoir topped up from the can.'), L('Wren', f.crankFree ? 'Crank next, then flame.' : 'Now the crank — rusted solid, worse luck. Wrench time.')]);
  }
  if (itemId === 'wick' && (hs.id === 'lampLens' || hs.id === 'reservoir'))
    return deny('A dry wick just smokes and sulks — Mara’s words. Soak it in oil first: use the oil can on the wick.');
  if (itemId === 'oil' && (hs.id === 'lampLens' || hs.id === 'reservoir'))
    return deny('Pouring oil straight in wastes half of it. Soak the wick first: use the oil can on the wick.');
  if (itemId === 'wrench' && hs.id === 'crank') {
    if (f.crankFree) return deny('It turns freely now. Use the crank itself.');
    f.crankFree = true; api.sfx('crank'); api.toast('The crank is free');
    return say('Wren', 'Heave — crack! Rust surrenders. The crank is free; now turn it properly.');
  }
  if (itemId === 'matches' && hs.id === 'lampLens') {
    if (f.lampLit) return deny('Already lit, already glorious.');
    if (!f.wickFitted) return deny('Lighting an empty lamp would just be theatre. Wick first.');
    if (!f.crankTurned) return deny('Not yet — raise the carriage with the crank first, or the flame sits too low.');
    f.lampLit = true; api.sfx('chime'); api.toast('The lamp is lit!');
    return api.win();
  }
  if (itemId === 'matches') return deny('Save the matches for the lamp. Everything else can stay dark.');
  return deny('That doesn’t belong there. Think like a keeper: oil, wick, crank, flame.');
}

/** Combining two inventory items. Returns true if handled. */
export function combine(st, a, b, api) {
  const pair = [a, b].sort().join('+');
  if (pair === 'oil+wick') {
    takeAway(st, 'wick'); st.selectedItem = null; give(st, 'oiledwick');
    api.sfx('pickup'); api.toast('Made an oiled wick');
    api.say([L('Wren', 'Soaked through and glistening. That wick will catch like a rumour.')]);
    return true;
  }
  api.sfx('deny');
  api.say([L('Wren', 'Those two have nothing to say to each other.')]);
  return true;
}

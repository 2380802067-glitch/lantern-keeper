// Dialogue queue: lines with a speaker name plate, optional choices on the last
// line. Advancing past the end closes it; choosing a reply swaps in its lines.
export function say(st, lines, choices = null) {
  st.dialogue = { lines, idx: 0, choices };
}
/** Advance one step. Returns true if the dialogue consumed the click/key. */
export function advance(st) {
  const d = st.dialogue;
  if (!d) return false;
  if (d.choices && d.idx === d.lines.length - 1) return true; // must pick a choice
  d.idx++;
  if (d.idx >= d.lines.length) st.dialogue = null;
  return true;
}
export function choose(st, i) {
  const d = st.dialogue;
  if (!d || !d.choices || !d.choices[i]) return false;
  const reply = d.choices[i].reply;
  st.dialogue = { lines: reply, idx: 0, choices: null };
  return true;
}
export function closeDialogue(st) { st.dialogue = null; }

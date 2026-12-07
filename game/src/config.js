// The Lantern Keeper — shared constants: canvas geometry, palette, item catalogue.
export const W = 1280;
export const H = 720;
export const SCENE_H = 548;          // painted scene occupies y 0..548, UI bar below
export const BAR_Y = SCENE_H;
export const WALK = { x0: 56, x1: 1224, y0: 428, y1: 534 };

export const PAL = {
  ink: '#2b2135', cream: '#f7ead2', gold: '#f2b950', amber: '#e8873a',
  duskTop: '#2e2a55', duskMid: '#7a4a72', duskLow: '#e8875a',
  sea: '#274b6d', seaHi: '#4d84a8', cliff: '#4a3b52', grass: '#3f6b4f',
  wood: '#7a4f35', woodDark: '#553620', wall: '#8a5f4d', coat: '#f2b950',
};

export const ITEMS = {
  matches:   { name: 'Matches',      blurb: 'A dry box of storm matches.' },
  sardines:  { name: 'Sardine tin',  blurb: 'Sardines in oil. Cat perfume.' },
  key:       { name: 'Brass key',    blurb: 'Warm from being sat on by a cat.' },
  oil:       { name: 'Oil can',      blurb: 'Lamp oil, nearly full.' },
  wrench:    { name: 'Wrench',       blurb: 'Heavy, honest, slightly rusty.' },
  wick:      { name: 'Dry wick',     blurb: 'A fresh cotton lamp wick.' },
  oiledwick: { name: 'Oiled wick',   blurb: 'A wick soaked in lamp oil, ready to burn.' },
  flower:    { name: 'Sea thrift',   blurb: 'A pink cliff flower, brave in the wind.' },
};

export const VERBS = [
  { id: 'look', label: 'Look' }, { id: 'take', label: 'Take' },
  { id: 'use', label: 'Use' },   { id: 'talk', label: 'Talk' },
];

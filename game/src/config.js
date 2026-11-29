// NEON FIST — tuning, fighters and move data. One clear job: every number the
// game balances on lives here, so the rest of the code never hard-codes a value.
export const W = 1280;
export const H = 720;
export const FLOOR = 620;
export const GRAVITY = 0.75;
export const WALK_BASE = 4.7;
export const JUMP_VEL = -14;
export const ROUND_TIME = 60;
export const ROUNDS_TO_WIN = 2;
export const BODY_HALF = 34;

// Move table: startup/active/recover are frames at 60fps; reach in px from the
// attacker's chest; damage in HP; hitstun/blockstun in frames; push in px/frame.
export const MOVES = {
  punch: { startup: 5, active: 2, recover: 9, reach: 96, damage: 6, hitstun: 12, blockstun: 8, push: 3.2, meter: 8 },
  kick: { startup: 9, active: 3, recover: 15, reach: 136, damage: 10, hitstun: 18, blockstun: 12, push: 5.5, meter: 12 },
  special: { startup: 11, active: 1, recover: 20, reach: 0, damage: 12, hitstun: 16, blockstun: 10, push: 4, cost: 50, meter: 0 },
};

export const FIGHTERS = [
  {
    name: 'VOLT',
    color: '#19e3ff',
    dark: '#0a5f7d',
    accent: '#ffe14d',
    skin: '#f2c9a0',
    scale: 1.18,
    walk: 4.9,
    style: 'visor',
    boltColor: '#7df3ff',
  },
  {
    name: 'EMBER',
    color: '#ff7a2f',
    dark: '#7d2c0c',
    accent: '#7dffce',
    skin: '#e8b48c',
    scale: 1.42,
    walk: 4.3,
    style: 'mohawk',
    boltColor: '#ffb14d',
  },
];

export function clamp(v, a, b) {
  return v < a ? a : v > b ? b : v;
}
export function lerp(a, b, t) {
  return a + (b - a) * t;
}

// The two players' key maps. P1 plays on the left hand, P2 on the arrows plus
// the keys right beside them, so two people can share one keyboard.
export const P1_KEYS = {
  left: 'a', right: 'd', jump: 'w', block: 's',
  punch: 'f', kick: 'g', special: 'h',
};
export const P2_KEYS = {
  left: 'arrowleft', right: 'arrowright', jump: 'arrowup', block: 'arrowdown',
  punch: 'k', kick: 'l', special: ';',
};

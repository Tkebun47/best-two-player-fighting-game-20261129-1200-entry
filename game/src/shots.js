// NEON FIST — deterministic setups for the four screenshots. A ?shot=
// parameter picks a frozen moment of the game: the title, a punch landing, a
// bolt in flight, or the K.O. finish. Real renders of the game's own code, with
// the action held still so the shot is readable at a glance.
import { FLOOR } from './config.js';
import { Bolt } from './projectiles.js';

export function applyShot(match, name) {
  const p1 = match.p1;
  const p2 = match.p2;
  match.frozen = true;

  if (name === 'title') {
    match.phase = 'title';
    p1.reset(150, 1);
    p2.reset(1130, -1);
    return;
  }

  if (name === 'fight') {
    match.phase = 'fight';
    match.round = 1;
    match.timer = 47;
    match.banner = '';
    match.bannerSub = '';
    p1.reset(560, 1, 68);
    p2.reset(690, -1, 74);
    p1.meter = 40;
    p2.meter = 65;
    match.shownHp = [68, 74];
    p1.attack = 'punch';
    p1.attackT = 6;
    p1.state = 'punch';
    p1.combo = 2;
    p2.hitT = 10;
    p2.state = 'hit';
    p2.stateT = 3;
    match.fx.burst(664, FLOOR - 95, '#ffd94d', 16);
    match.fx.text(664, FLOOR - 130, '-6', '#ffffff');
    return;
  }

  if (name === 'special') {
    match.phase = 'fight';
    match.round = 2;
    match.timer = 33;
    match.banner = '';
    match.bannerSub = '';
    p1.reset(430, 1, 55);
    p2.reset(860, -1, 81);
    p1.meter = 25;
    p2.meter = 90;
    match.shownHp = [55, 81];
    p1.attack = 'special';
    p1.attackT = 14;
    p1.state = 'special';
    p2.blocking = true;
    p2.state = 'block';
    match.bolts = [new Bolt(640, FLOOR - 100, 1, p1, p1.def.boltColor, 12)];
    match.fx.ring(640, FLOOR - 100, p1.def.boltColor);
    return;
  }

  if (name === 'ko') {
    match.phase = 'roundEnd';
    match.phaseT = 0.5;
    match.round = 1;
    match.timer = 12;
    p1.reset(520, 1, 41);
    p2.reset(760, -1, 0);
    p1.wins = 1;
    p1.meter = 70;
    p2.meter = 20;
    match.shownHp = [41, 0];
    p2.ko = true;
    p2.state = 'ko';
    p2.stateT = 8;
    match.banner = 'K.O.!';
    match.bannerSub = 'VOLT TAKES ROUND 1';
    match.fx.burst(760, FLOOR - 90, '#ffd94d', 26);
    match.fx.ring(760, FLOOR - 90, '#ffd94d');
    match.fx.text(760, FLOOR - 150, '-10', '#ffffff');
  }
}

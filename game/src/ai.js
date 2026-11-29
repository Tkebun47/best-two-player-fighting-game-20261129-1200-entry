// NEON FIST — the computer opponent. A small planner that re-picks a plan a
// few times a second: close in, strike in range, throw a bolt from afar, block
// when the other fighter is winding up, jump in sometimes, and back off to
// breathe when its health is low. Imperfect on purpose, so a human can read it.
export class AIController {
  constructor() {
    this.plan = 'approach';
    this.planT = 0;
    this.react = 0;
  }

  decide(me, foe) {
    const out = { left: false, right: false, jump: false, block: false, punch: false, kick: false, special: false };
    if (me.hitT > 0 || me.blockstun > 0 || me.attack || me.ko) return out;
    this.planT--;
    this.react--;
    const dist = Math.abs(foe.x - me.x);
    const dir = foe.x > me.x ? 1 : -1;

    if (this.planT <= 0) {
      this.planT = 18 + Math.floor(Math.random() * 22);
      const roll = Math.random();
      if (me.hp < 28 && roll < 0.3) this.plan = 'retreat';
      else if (foe.attack && dist < 190 && roll < 0.55) this.plan = 'block';
      else if (dist > 260 && me.meter >= 50 && roll < 0.4) this.plan = 'special';
      else if (dist > 150) this.plan = 'approach';
      else if (roll < 0.55) this.plan = 'punch';
      else if (roll < 0.8) this.plan = 'kick';
      else if (roll < 0.88) this.plan = 'jump-in';
      else this.plan = 'hold';
    }

    if (this.plan === 'approach') {
      if (dir > 0) out.right = true;
      else out.left = true;
      if (dist > 330 && Math.random() < 0.02) out.jump = true;
    } else if (this.plan === 'retreat') {
      if (dir > 0) out.left = true;
      else out.right = true;
      if (Math.random() < 0.25) out.block = true;
    } else if (this.plan === 'block') {
      out.block = true;
    } else if (this.plan === 'jump-in') {
      out.jump = true;
      if (dir > 0) out.right = true;
      else out.left = true;
    } else if (this.plan === 'punch' && this.react <= 0) {
      out.punch = true;
      this.react = 20;
    } else if (this.plan === 'kick' && this.react <= 0) {
      out.kick = true;
      this.react = 26;
    } else if (this.plan === 'special' && this.react <= 0) {
      out.special = true;
      this.react = 30;
    }
    return out;
  }
}

// NEON FIST — one fighter: its body, its state machine and its moves.
// A fighter is idle, walking, jumping, blocking, attacking, hurt or knocked
// out; every transition lives here, and the match only asks it to update.
import { BODY_HALF, FLOOR, GRAVITY, JUMP_VEL, MOVES, clamp } from './config.js';
import { Bolt } from './projectiles.js';

export class Fighter {
  constructor(def, x, face) {
    this.def = def;
    this.name = def.name;
    this.x = x;
    this.y = FLOOR;
    this.vx = 0;
    this.vy = 0;
    this.face = face;
    this.hp = 100;
    this.meter = 0;
    this.wins = 0;
    this.state = 'idle';
    this.stateT = 0;
    this.attack = null;
    this.attackT = 0;
    this.hitT = 0;
    this.blockstun = 0;
    this.onGround = true;
    this.blocking = false;
    this.ko = false;
    this.walkPhase = 0;
    this.atkCd = 0;
    this.combo = 0;
    this.comboTimer = 0;
    this.ai = null;
  }

  reset(x, face, hp) {
    this.x = x;
    this.y = FLOOR;
    this.vx = 0;
    this.vy = 0;
    this.face = face;
    this.hp = hp === undefined ? 100 : hp;
    this.meter = 0;
    this.state = 'idle';
    this.stateT = 0;
    this.attack = null;
    this.attackT = 0;
    this.hitT = 0;
    this.blockstun = 0;
    this.onGround = true;
    this.blocking = false;
    this.ko = false;
    this.walkPhase = 0;
    this.atkCd = 0;
    this.combo = 0;
    this.comboTimer = 0;
  }

  comboReset() {
    this.combo = 0;
    this.comboTimer = 0;
  }

  startAttack(kind, world) {
    if (this.attack || this.hitT > 0 || !this.onGround || this.ko) return false;
    if (kind === 'special') {
      if (this.meter < MOVES.special.cost) {
        world.fx.text(this.x, this.y - 240, 'NEED METER', '#9adfff');
        return false;
      }
      this.meter -= MOVES.special.cost;
    }
    this.attack = kind;
    this.attackT = 0;
    this.state = kind;
    this.stateT = 0;
    this.atkCd = kind === 'punch' ? 14 : kind === 'kick' ? 20 : 26;
    return true;
  }

  // The active frame of a strike: does it connect with the opponent?
  resolveStrike(opponent, world) {
    const move = MOVES[this.attack];
    const gap = Math.abs(opponent.x - this.x);
    const inFront = Math.sign(opponent.x - this.x) === this.face || gap < 40;
    if (gap > move.reach + BODY_HALF || !inFront || opponent.ko) return;
    const hx = opponent.x - opponent.face * 26;
    const hy = opponent.y - 95;
    if (opponent.blocking && opponent.onGround && !opponent.attack) {
      opponent.hp = Math.max(0, opponent.hp - 1);
      opponent.blockstun = move.blockstun;
      opponent.meter = Math.min(100, opponent.meter + 4);
      world.fx.burst(hx, hy, '#9adfff', 8);
      world.fx.text(hx, hy - 20, 'BLOCK', '#9adfff');
      world.sfx.block();
      return;
    }
    opponent.hp = Math.max(0, opponent.hp - move.damage);
    opponent.hitT = move.hitstun;
    opponent.state = 'hit';
    opponent.stateT = 0;
    opponent.vx = this.face * move.push;
    opponent.comboReset();
    this.combo++;
    this.comboTimer = 72;
    this.meter = Math.min(100, this.meter + move.meter);
    opponent.meter = Math.min(100, opponent.meter + 5);
    world.fx.burst(hx, hy, '#ffd94d', this.attack === 'kick' ? 18 : 13);
    world.fx.text(hx, hy - 20, '-' + move.damage, '#ffffff');
    if (this.combo >= 2) world.fx.text(this.x, this.y - 250, this.combo + ' HITS!', '#ffd94d');
    world.hitStop(this.attack === 'kick' ? 5 : 3);
    world.shake(this.attack === 'kick' ? 8 : 5);
    if (this.attack === 'kick') world.sfx.kick();
    else world.sfx.punch();
    if (opponent.hp <= 0) world.endRound(this, this.attack === 'kick' ? 'K.O. — HEAVY KICK' : 'K.O.');
  }

  update(dt, input, opponent, world) {
    if (this.ko) {
      this.stateT++;
      return;
    }
    // Being hit interrupts whatever attack was in progress.
    if (this.hitT > 0) this.attack = null;
    if (this.hitT > 0) this.hitT--;
    if (this.blockstun > 0) this.blockstun--;
    if (this.atkCd > 0) this.atkCd--;
    if (this.comboTimer > 0) {
      this.comboTimer--;
      if (this.comboTimer === 0) this.combo = 0;
    }
    this.face = opponent.x > this.x ? 1 : -1;

    if (this.attack) {
      this.attackT++;
      const move = MOVES[this.attack];
      if (this.attack === 'special' && this.attackT === move.startup) {
        world.spawnBolt(new Bolt(
          this.x + this.face * 56, this.y - 100, this.face, this,
          this.def.boltColor, move.damage,
        ));
        world.sfx.bolt();
      } else if (this.attack !== 'special' && this.attackT === move.startup) {
        this.resolveStrike(opponent, world);
      }
      const total = move.startup + move.active + move.recover;
      if (this.attackT >= total) {
        this.attack = null;
        this.state = 'idle';
        this.stateT = 0;
      }
    } else if (this.hitT > 0 || this.blockstun > 0) {
      this.blocking = false;
      // No control while stunned or knocked back.
    } else {
      this.blocking = input.block && this.onGround;
      if (input.jump && this.onGround) {
        this.vy = JUMP_VEL;
        this.onGround = false;
        this.state = 'jump';
        this.stateT = 0;
        world.sfx.jump();
        world.fx.dust(this.x, FLOOR);
      }
      const speed = this.def.walk;
      if (input.left && !this.blocking) {
        this.vx = -speed;
        if (this.onGround) this.state = 'walk';
      } else if (input.right && !this.blocking) {
        this.vx = speed;
        if (this.onGround) this.state = 'walk';
      } else {
        this.vx *= 0.6;
        if (this.onGround) this.state = this.blocking ? 'block' : 'idle';
      }
      if (this.blocking) this.state = 'block';
      if (this.atkCd <= 0) {
        if (input.special) this.startAttack('special', world);
        else if (input.punch) this.startAttack('punch', world);
        else if (input.kick) this.startAttack('kick', world);
      }
    }

    this.x += this.vx;
    this.vx *= 0.86;
    if (!this.onGround) {
      this.vy += GRAVITY;
      this.y += this.vy;
      if (this.y >= FLOOR) {
        this.y = FLOOR;
        this.vy = 0;
        this.onGround = true;
        world.fx.dust(this.x, FLOOR);
        if (!this.attack) this.state = 'idle';
      }
    }
    this.x = clamp(this.x, 70, 1280 - 70);
    this.stateT++;
    if (this.state === 'walk') this.walkPhase += 0.22;
  }
}

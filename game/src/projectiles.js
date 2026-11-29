// NEON FIST — energy bolts, the special move. A bolt is a glowing orb that
// flies straight across the stage until it hits the opponent or leaves the
// screen. Blocked bolts chip; clean hits hurt and launch.
import { W } from './config.js';

export class Bolt {
  constructor(x, y, dir, owner, color, damage) {
    this.x = x;
    this.y = y;
    this.vx = dir * 9.5;
    this.owner = owner;
    this.color = color;
    this.damage = damage;
    this.dead = false;
    this.trail = [];
  }

  update(opponent, world) {
    this.trail.push({ x: this.x, y: this.y });
    if (this.trail.length > 10) this.trail.shift();
    this.x += this.vx;
    const gap = Math.abs(opponent.x - this.x);
    const inFront = Math.sign(opponent.x - this.x) === Math.sign(this.vx) || gap < 30;
    if (gap < 46 && Math.abs(opponent.y - this.y) < 150 && inFront && !opponent.ko) {
      const blocked = opponent.blocking && opponent.onGround;
      if (blocked) {
        opponent.hp = Math.max(0, opponent.hp - 2);
        opponent.blockstun = 10;
        world.fx.burst(this.x, this.y, '#9adfff', 8);
        world.fx.text(this.x, this.y - 24, 'BLOCK', '#9adfff');
        world.sfx.block();
      } else {
        opponent.hp = Math.max(0, opponent.hp - this.damage);
        opponent.hitT = 16;
        opponent.state = 'hit';
        opponent.stateT = 0;
        opponent.vx = Math.sign(this.vx) * 5;
        opponent.comboReset();
        world.fx.burst(this.x, this.y, this.color, 18);
        world.fx.ring(this.x, this.y, this.color);
        world.fx.text(this.x, this.y - 24, '-' + this.damage, '#ffffff');
        world.hitStop(4);
        world.shake(7);
        world.sfx.kick();
        if (opponent.hp <= 0) world.endRound(this.owner, 'K.O. — ENERGY BOLT');
      }
      this.dead = true;
      return;
    }
    if (this.x < -40 || this.x > W + 40) this.dead = true;
  }

  draw(ctx) {
    for (let i = 0; i < this.trail.length; i++) {
      const p = this.trail[i];
      ctx.globalAlpha = (i / this.trail.length) * 0.5;
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 6 + i * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.save();
    ctx.shadowColor = this.color;
    ctx.shadowBlur = 24;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(this.x, this.y, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

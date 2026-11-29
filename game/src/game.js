// NEON FIST — the match: title, intro, fight, round end and match end, the
// 60-second clock, best of 3, hit-stop and screen shake. One clear job: decide
// what phase the game is in and drive the fighters through it.
import { BODY_HALF, FLOOR, FIGHTERS, P1_KEYS, P2_KEYS, ROUND_TIME, ROUNDS_TO_WIN, W, clamp } from './config.js';
import { Fighter } from './fighter.js';
import { AIController } from './ai.js';
import { drawBanner, drawFighter, drawHUD, drawMatchEnd, drawStage, drawTitle, TITLE_BUTTONS } from './render.js';

export class Match {
  constructor(input, sfx, fx) {
    this.input = input;
    this.sfx = sfx;
    this.fx = fx;
    this.p1 = new Fighter(FIGHTERS[0], 380, 1);
    this.p2 = new Fighter(FIGHTERS[1], 900, -1);
    this.mouse = { x: 0, y: 0 };
    this.mode = 'cpu';
    this.phase = 'title';
    this.phaseT = 0;
    this.round = 1;
    this.timer = ROUND_TIME;
    this.timerAcc = 0;
    this.banner = '';
    this.bannerSub = '';
    this.hitStop = 0;
    this.shake = 0;
    this.frozen = false;
    this.bolts = [];
    this.shownHp = [100, 100];
  }

  world() {
    return {
      fx: this.fx,
      sfx: this.sfx,
      hitStop: (n) => { this.hitStop = Math.max(this.hitStop, n); },
      shake: (n) => { this.shake = Math.max(this.shake, n); },
      endRound: (w, h) => this.endRound(w, h),
      spawnBolt: (b) => this.bolts.push(b),
    };
  }

  startMatch(mode) {
    this.mode = mode;
    this.p1.ai = mode === 'demo' ? new AIController() : null;
    this.p2.ai = mode === 'versus' ? null : new AIController();
    this.p1.wins = 0;
    this.p2.wins = 0;
    this.startRound(1);
    this.sfx.ui();
  }

  startRound(n) {
    this.round = n;
    this.timer = ROUND_TIME;
    this.timerAcc = 0;
    this.bolts = [];
    this.p1.reset(380, 1);
    this.p2.reset(900, -1);
    this.shownHp = [100, 100];
    this.phase = 'intro';
    this.phaseT = 0;
    this.banner = 'ROUND ' + n;
    this.bannerSub = n === 1 ? 'FIRST TO 2 ROUNDS WINS' : '';
    this.sfx.round();
  }

  endRound(winner, how) {
    if (this.phase !== 'fight') return;
    winner.wins++;
    const loser = winner === this.p1 ? this.p2 : this.p1;
    loser.ko = true;
    loser.state = 'ko';
    loser.stateT = 0;
    this.sfx.ko();
    this.shake = 14;
    this.fx.burst(loser.x, loser.y - 90, '#ffd94d', 26);
    this.fx.ring(loser.x, loser.y - 90, '#ffd94d');
    if (winner.wins >= ROUNDS_TO_WIN) {
      this.phase = 'over';
      this.phaseT = 0;
      this.banner = winner.name + ' WINS THE MATCH';
      this.bannerSub = 'PRESS ENTER OR CLICK TO REMATCH';
    } else {
      this.phase = 'roundEnd';
      this.phaseT = 0;
      this.banner = winner.name + ' WINS';
      this.bannerSub = how || '';
    }
  }

  readFighterInput(f, keys) {
    if (f.ai) return f.ai.decide(f, f === this.p1 ? this.p2 : this.p1);
    const inp = this.input;
    return {
      left: inp.isDown(keys.left),
      right: inp.isDown(keys.right),
      jump: inp.wasPressed(keys.jump),
      block: inp.isDown(keys.block),
      punch: inp.wasPressed(keys.punch),
      kick: inp.wasPressed(keys.kick),
      special: inp.wasPressed(keys.special),
    };
  }

  update(dt) {
    if (this.frozen) return;
    this.mouse.x = this.input.mouse.x;
    this.mouse.y = this.input.mouse.y;

    if (this.phase === 'title') {
      if (this.input.mouse.clicked) {
        for (const b of TITLE_BUTTONS) {
          if (this.mouse.x >= b.x && this.mouse.x <= b.x + b.w
            && this.mouse.y >= b.y && this.mouse.y <= b.y + b.h) {
            this.startMatch(b.mode);
            return;
          }
        }
      }
      if (this.input.wasPressed('1')) this.startMatch('cpu');
      else if (this.input.wasPressed('2')) this.startMatch('versus');
      else if (this.input.wasPressed('d')) this.startMatch('demo');
      else if (this.input.wasPressed('enter')) this.startMatch('cpu');
      // Idle fighters still breathe on the title screen.
      const idle = { left: false, right: false, jump: false, block: false, punch: false, kick: false, special: false };
      this.p1.update(dt, idle, this.p2, this.world());
      this.p2.update(dt, idle, this.p1, this.world());
      this.fx.update();
      return;
    }
    if (this.phase === 'over') {
      if (this.input.wasPressed('enter') || this.input.wasPressed('r') || this.input.mouse.clicked) {
        this.startMatch(this.mode);
      }
      this.p1.update(dt, { left: false, right: false, jump: false, block: false, punch: false, kick: false, special: false }, this.p2, this.world());
      this.p2.update(dt, { left: false, right: false, jump: false, block: false, punch: false, kick: false, special: false }, this.p1, this.world());
      this.fx.update();
      return;
    }

    if (this.hitStop > 0) {
      this.hitStop--;
      this.fx.update();
      return;
    }

    if (this.phase === 'intro') {
      this.phaseT += dt;
      if (this.phaseT > 1.6) {
        this.phase = 'fight';
        this.phaseT = 0;
        this.banner = '';
        this.bannerSub = '';
      }
    } else if (this.phase === 'fight') {
      this.timerAcc += dt;
      if (this.timerAcc >= 1) {
        this.timerAcc -= 1;
        this.timer--;
        if (this.timer <= 0) {
          this.timer = 0;
          this.endRound(this.p1.hp >= this.p2.hp ? this.p1 : this.p2, 'TIME UP');
        }
      }
      const w = this.world();
      const i1 = this.readFighterInput(this.p1, P1_KEYS);
      const i2 = this.readFighterInput(this.p2, P2_KEYS);
      this.p1.update(dt, i1, this.p2, w);
      this.p2.update(dt, i2, this.p1, w);
      // Push the fighters apart so they never overlap.
      const gap = this.p1.x - this.p2.x;
      if (Math.abs(gap) < BODY_HALF * 2 + 6 && Math.abs(this.p1.y - this.p2.y) < 40) {
        const push = (BODY_HALF * 2 + 6 - Math.abs(gap)) / 2 * (gap >= 0 ? 1 : -1);
        this.p1.x = clamp(this.p1.x + push, 70, W - 70);
        this.p2.x = clamp(this.p2.x - push, 70, W - 70);
      }
    } else if (this.phase === 'roundEnd') {
      this.phaseT += dt;
      const w = this.world();
      const idle = { left: false, right: false, jump: false, block: false, punch: false, kick: false, special: false };
      this.p1.update(dt, idle, this.p2, w);
      this.p2.update(dt, idle, this.p1, w);
      if (this.phaseT > 2.2) {
        if (this.p1.wins >= ROUNDS_TO_WIN || this.p2.wins >= ROUNDS_TO_WIN) this.phase = 'over';
        else this.startRound(this.round + 1);
      }
    }

    // Bolts fly in every phase but the title.
    for (let i = this.bolts.length - 1; i >= 0; i--) {
      const b = this.bolts[i];
      const foe = b.owner === this.p1 ? this.p2 : this.p1;
      b.update(foe, this.world());
      if (b.dead) this.bolts.splice(i, 1);
    }
    this.fx.update();

    // Ghost health bars drain toward the real value.
    this.shownHp[0] += (this.p1.hp - this.shownHp[0]) * 0.06;
    this.shownHp[1] += (this.p2.hp - this.shownHp[1]) * 0.06;
    if (this.shake > 0) {
      this.shake *= 0.86;
      if (this.shake < 0.3) this.shake = 0;
    }
  }

  draw(ctx, t) {
    ctx.save();
    if (this.shake > 0) ctx.translate((Math.random() - 0.5) * this.shake * 2, (Math.random() - 0.5) * this.shake * 2);
    drawStage(ctx, t);
    if (this.phase === 'title') {
      drawFighter(ctx, this.p1, t);
      drawFighter(ctx, this.p2, t);
      drawTitle(ctx, this, t);
    } else if (this.phase === 'over') {
      drawFighter(ctx, this.p1, t);
      drawFighter(ctx, this.p2, t);
      drawMatchEnd(ctx, this);
    } else {
      drawFighter(ctx, this.p1, t);
      drawFighter(ctx, this.p2, t);
      for (const b of this.bolts) b.draw(ctx);
      this.fx.draw(ctx);
      drawHUD(ctx, this);
      if (this.phase === 'intro' || this.phase === 'roundEnd') drawBanner(ctx, this.banner, this.bannerSub);
    }
    ctx.restore();
  }
}

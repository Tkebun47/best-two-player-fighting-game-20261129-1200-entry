// NEON FIST — hit sparks, dust, shockwave rings and floating combat text.
// One clear job: everything that flashes, flies or fades after a hit lives here.
export class FX {
  constructor() {
    this.parts = [];
    this.floats = [];
  }

  burst(x, y, color, n, speed) {
    for (let i = 0; i < (n || 14); i++) {
      const a = Math.random() * Math.PI * 2;
      const s = (speed || 5) * (0.4 + Math.random() * 0.8);
      this.parts.push({
        x, y,
        vx: Math.cos(a) * s, vy: Math.sin(a) * s - 2,
        life: 14 + Math.random() * 14, max: 28,
        size: 2 + Math.random() * 3, color, grav: 0.25, kind: 'spark',
      });
    }
  }

  dust(x, y) {
    for (let i = 0; i < 6; i++) {
      this.parts.push({
        x: x + (Math.random() * 28 - 14), y: y + (Math.random() * 6 - 3),
        vx: Math.random() * 2 - 1, vy: -0.2 - Math.random() * 1.4,
        life: 10 + Math.random() * 10, max: 20,
        size: 2 + Math.random() * 2, color: 'rgba(200,190,210,0.7)', grav: 0.05, kind: 'dust',
      });
    }
  }

  ring(x, y, color) {
    this.parts.push({
      x, y, vx: 0, vy: 0, life: 18, max: 18,
      size: 8, color, grav: 0, kind: 'ring',
    });
  }

  text(x, y, str, color) {
    this.floats.push({ x, y, str, color, life: 42 });
  }

  update() {
    for (let i = this.parts.length - 1; i >= 0; i--) {
      const p = this.parts[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.grav;
      if (p.kind === 'ring') p.size += 6;
      p.life--;
      if (p.life <= 0) this.parts.splice(i, 1);
    }
    for (let i = this.floats.length - 1; i >= 0; i--) {
      const f = this.floats[i];
      f.y -= 1.2;
      f.life--;
      if (f.life <= 0) this.floats.splice(i, 1);
    }
  }

  draw(ctx) {
    for (const p of this.parts) {
      ctx.globalAlpha = Math.max(p.life / p.max, 0);
      if (p.kind === 'ring') {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center';
    for (const f of this.floats) {
      ctx.globalAlpha = Math.min(f.life / 20, 1);
      ctx.fillStyle = f.color;
      ctx.font = 'bold 22px Arial, sans-serif';
      ctx.fillText(f.str, f.x, f.y);
    }
    ctx.globalAlpha = 1;
  }
}

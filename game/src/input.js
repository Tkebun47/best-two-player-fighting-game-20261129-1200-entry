// NEON FIST — keyboard and mouse input. Keys are tracked as held (down) and as
// single-frame edges (pressed); the game loop consumes edges, then endFrame()
// clears them so a held key never fires twice.
export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.down = new Set();
    this.hit = new Set();
    this.mouse = { x: 0, y: 0, clicked: false };
    addEventListener('keydown', (e) => {
      const k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
      if (!this.down.has(k)) this.hit.add(k);
      this.down.add(k);
    });
    addEventListener('keyup', (e) => {
      this.down.delete(e.key.toLowerCase());
    });
    canvas.addEventListener('mousedown', (e) => {
      const r = canvas.getBoundingClientRect();
      this.mouse.x = ((e.clientX - r.left) / r.width) * canvas.width;
      this.mouse.y = ((e.clientY - r.top) / r.height) * canvas.height;
      this.mouse.clicked = true;
    });
    addEventListener('blur', () => {
      this.down.clear();
      this.hit.clear();
    });
  }

  isDown(code) {
    return this.down.has(code);
  }

  wasPressed(code) {
    return this.hit.has(code);
  }

  consume(code) {
    if (this.hit.has(code)) {
      this.hit.delete(code);
      return true;
    }
    return false;
  }

  endFrame() {
    this.hit.clear();
    this.mouse.clicked = false;
  }
}

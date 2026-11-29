// NEON FIST — every sound is synthesized with WebAudio. No audio files, no
// network: the game ships silent and makes its own noise.
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensure() {
    if (!this.ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AC();
      } catch (e) {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    return this.ctx;
  }

  tone(freq, dur, type, vol, slideTo) {
    if (this.muted) return;
    const ac = this.ensure();
    if (!ac) return;
    try {
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = type || 'square';
      o.frequency.setValueAtTime(freq, ac.currentTime);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
      g.gain.setValueAtTime(vol || 0.08, ac.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
      o.connect(g);
      g.connect(ac.destination);
      o.start();
      o.stop(ac.currentTime + dur);
    } catch (e) { /* audio unavailable: play silent */ }
  }

  noise(dur, vol, cutoff) {
    if (this.muted) return;
    const ac = this.ensure();
    if (!ac) return;
    try {
      const len = Math.max(1, Math.floor(ac.sampleRate * dur));
      const buf = ac.createBuffer(1, len, ac.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = ac.createBufferSource();
      src.buffer = buf;
      const filter = ac.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = cutoff || 1200;
      const g = ac.createGain();
      g.gain.setValueAtTime(vol || 0.1, ac.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
      src.connect(filter);
      filter.connect(g);
      g.connect(ac.destination);
      src.start();
    } catch (e) { /* audio unavailable */ }
  }

  punch() { this.tone(190, 0.09, 'square', 0.11, 90); this.noise(0.06, 0.08, 900); }
  kick() { this.tone(120, 0.15, 'sawtooth', 0.13, 55); this.noise(0.1, 0.1, 700); }
  block() { this.tone(540, 0.05, 'triangle', 0.07, 700); }
  jump() { this.tone(300, 0.09, 'sine', 0.05, 620); }
  bolt() { this.tone(880, 0.18, 'sawtooth', 0.07, 220); this.noise(0.12, 0.05, 2400); }
  ko() { this.tone(95, 0.5, 'sawtooth', 0.15, 40); this.tone(55, 0.7, 'sine', 0.15, 30); this.noise(0.4, 0.12, 500); }
  ui() { this.tone(440, 0.08, 'square', 0.06, 660); }
  round() { this.tone(523, 0.12, 'square', 0.08); this.tone(784, 0.18, 'square', 0.08); }
}

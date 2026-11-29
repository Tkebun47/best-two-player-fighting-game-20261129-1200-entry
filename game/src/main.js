// NEON FIST — boot and main loop. Wires the canvas, input, sound, effects and
// match together, then runs one frame at a time: update, draw, clear edges.
import { H, W } from './config.js';
import { SoundBank } from './audio.js';
import { Input } from './input.js';
import { FX } from './particles.js';
import { Match } from './game.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const sfx = new SoundBank();
const fx = new FX();
const input = new Input(canvas);
const match = new Match(input, sfx, fx);

const qs = new URLSearchParams(location.search);
if (qs.get('demo') === '1') match.startMatch('demo');
const shot = qs.get('shot');
if (shot) applyShot(match, shot);

let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  const t = match.frozen ? 1000 : now / 16.7;

  if (input.wasPressed('m')) sfx.muted = !sfx.muted;
  if (match.phase === 'over' && input.wasPressed('r')) match.startMatch(match.mode);

  match.update(dt);
  ctx.clearRect(0, 0, W, H);
  match.draw(ctx, t);
  input.endFrame();
}
requestAnimationFrame(frame);

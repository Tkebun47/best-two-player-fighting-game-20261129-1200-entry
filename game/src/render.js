// NEON FIST — everything the eye sees: the rooftop stage, the two fighters,
// the HUD, the banners and the title screen. One clear job: draw, never decide.
import { BODY_HALF, FLOOR, H, W, clamp } from './config.js';

export const TITLE_BUTTONS = [
  { label: '1P VS CPU', mode: 'cpu', x: 290, y: 410, w: 220, h: 56 },
  { label: '2 PLAYERS', mode: 'versus', x: 530, y: 410, w: 220, h: 56 },
  { label: 'AI DEMO', mode: 'demo', x: 770, y: 410, w: 220, h: 56 },
];

// Seeded skyline windows and rain drops, so the stage looks the same every run.
const WINDOWS = [];
for (let i = 0; i < 90; i++) {
  WINDOWS.push({ x: (i * 137) % 1280, y: 300 + ((i * 89) % 170), on: (i * 7) % 5 !== 0 });
}
const RAIN = [];
for (let i = 0; i < 70; i++) {
  RAIN.push({ x: (i * 173) % 1280, y: (i * 211) % 720, len: 14 + (i % 18) });
}

export function drawStage(ctx, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#050718');
  sky.addColorStop(0.45, '#0e1a3a');
  sky.addColorStop(0.78, '#173a4d');
  sky.addColorStop(1, '#0a0d1a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // Stars.
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  for (let i = 0; i < 40; i++) {
    const sx = (i * 211) % 1280;
    const sy = (i * 97) % 220;
    ctx.globalAlpha = 0.25 + 0.45 * Math.abs(Math.sin(t * 0.02 + i));
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.globalAlpha = 1;

  // Crescent moon, pale cyan.
  ctx.save();
  ctx.shadowColor = '#19e3ff';
  ctx.shadowBlur = 55;
  ctx.fillStyle = '#d9fbff';
  ctx.beginPath();
  ctx.arc(1080, 120, 58, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#0e1a3a';
  ctx.beginPath();
  ctx.arc(1104, 104, 50, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Far skyline.
  ctx.fillStyle = '#0b1230';
  for (let i = 0; i < 16; i++) {
    const bx = i * 82;
    const bh = 120 + ((i * 67) % 150);
    ctx.fillRect(bx, 480 - bh, 74, bh);
  }
  // Near skyline with lit windows.
  ctx.fillStyle = '#101a3d';
  for (let i = 0; i < 11; i++) {
    const bx = i * 120 - 20;
    const bh = 90 + ((i * 53) % 110);
    ctx.fillRect(bx, 500 - bh, 104, bh);
  }
  for (const wn of WINDOWS) {
    if (!wn.on) continue;
    ctx.fillStyle = Math.sin(t * 0.03 + wn.x) > 0 ? 'rgba(255,205,90,0.75)' : 'rgba(120,220,255,0.6)';
    ctx.fillRect(wn.x, wn.y, 7, 9);
  }

  // Holographic billboards.
  drawBillboard(ctx, 180, 190, 150, 84, '#19e3ff', 'NEON', t);
  drawBillboard(ctx, 950, 210, 150, 84, '#ff7a2f', 'FIST', t + 40);

  // Rain.
  ctx.strokeStyle = 'rgba(160,210,255,0.28)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (const r of RAIN) {
    const y = (r.y + t * 9) % 720;
    ctx.moveTo(r.x, y);
    ctx.lineTo(r.x - 3, y + r.len);
  }
  ctx.stroke();

  // Rooftop floor: dark slabs, a glowing grid and a neon edge.
  const fl = ctx.createLinearGradient(0, FLOOR, 0, H);
  fl.addColorStop(0, '#1c2440');
  fl.addColorStop(0.15, '#161c33');
  fl.addColorStop(1, '#0a0d1a');
  ctx.fillStyle = fl;
  ctx.fillRect(0, FLOOR, W, H - FLOOR);
  ctx.strokeStyle = 'rgba(25,227,255,0.16)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 5; i++) {
    const y = FLOOR + 18 + i * 20;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  for (let i = -6; i <= 6; i++) {
    ctx.beginPath();
    ctx.moveTo(640 + i * 90, FLOOR);
    ctx.lineTo(640 + i * 190, H);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(25,227,255,0.7)';
  ctx.fillRect(0, FLOOR, W, 3);
  ctx.fillStyle = 'rgba(255,122,47,0.5)';
  ctx.fillRect(0, FLOOR + 3, W, 1);
}

function drawBillboard(ctx, x, y, w, h, color, word, t) {
  ctx.save();
  ctx.globalAlpha = 0.85 + 0.1 * Math.sin(t * 0.05);
  ctx.fillStyle = 'rgba(8,12,28,0.9)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);
  ctx.shadowColor = color;
  ctx.shadowBlur = 18;
  ctx.fillStyle = color;
  ctx.font = '900 34px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(word, x + w / 2, y + h / 2);
  ctx.restore();
}

function drawFighterBody(ctx, f, t) {
  const def = f.def;
  const C = def.color;
  const D = def.dark;
  const A = def.accent;
  const S = def.scale;
  const bob = f.state === 'idle' ? Math.sin(f.stateT * 0.09) * 2 : 0;
  const crouch = f.state === 'block' ? 10 : 0;
  const swing = f.state === 'walk' ? Math.sin(f.walkPhase) * 13 : 0;

  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.scale(f.face, 1);
  ctx.scale(S, S);
  if (f.ko) ctx.rotate(-Math.PI / 2 * 0.92);

  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 52, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Legs.
  ctx.strokeStyle = D;
  ctx.beginPath();
  ctx.moveTo(-4, -72 + crouch);
  ctx.lineTo(-16 + swing, -2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(4, -72 + crouch);
  ctx.lineTo(16 - swing, -2);
  ctx.stroke();

  // Rear arm.
  ctx.strokeStyle = D;
  ctx.beginPath();
  ctx.moveTo(-2, -116 + crouch + bob);
  ctx.lineTo(-26, -90 + crouch);
  ctx.stroke();

  // Torso.
  ctx.fillStyle = C;
  ctx.beginPath();
  ctx.moveTo(-17, -128 + crouch + bob);
  ctx.lineTo(17, -128 + crouch + bob);
  ctx.lineTo(13, -66 + crouch);
  ctx.lineTo(-13, -66 + crouch);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-15, -120 + crouch + bob);
  ctx.lineTo(15, -120 + crouch + bob);
  ctx.stroke();

  // Belt.
  ctx.fillStyle = A;
  ctx.fillRect(-16, -84 + crouch, 32, 8);

  // Head.
  ctx.fillStyle = def.skin;
  ctx.beginPath();
  ctx.arc(6, -148 + crouch + bob, 17, 0, Math.PI * 2);
  ctx.fill();
  if (def.style === 'visor') {
    ctx.fillStyle = C;
    ctx.beginPath();
    ctx.arc(6, -153 + crouch + bob, 17, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8fdff';
    ctx.fillRect(-2, -154 + crouch + bob, 22, 6);
    ctx.strokeStyle = A;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(6, -164 + crouch + bob);
    ctx.lineTo(6, -176 + crouch + bob);
    ctx.stroke();
    ctx.fillStyle = A;
    ctx.beginPath();
    ctx.arc(6, -178 + crouch + bob, 4, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Flame mohawk.
    ctx.fillStyle = '#ffcf4d';
    for (let i = 0; i < 4; i++) {
      const mx = -4 + i * 9;
      ctx.beginPath();
      ctx.moveTo(mx - 5, -158 + crouch + bob);
      ctx.lineTo(mx, -176 - (i % 2) * 6 + crouch + bob);
      ctx.lineTo(mx + 5, -158 + crouch + bob);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = C;
    ctx.beginPath();
    ctx.arc(6, -152 + crouch + bob, 17, Math.PI, Math.PI * 2);
    ctx.fill();
  }
  // Eye.
  ctx.fillStyle = '#111';
  ctx.fillRect(14, -150 + crouch + bob, 4, 4);

  // Front arm: pose by state.
  if (f.attack === 'punch') {
    const ext = Math.sin(Math.min(f.attackT, 8) / 8 * Math.PI) * 46;
    ctx.strokeStyle = C;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(8, -116 + crouch + bob);
    ctx.lineTo(20 + ext, -112 + crouch + bob);
    ctx.stroke();
    ctx.fillStyle = def.skin;
    ctx.beginPath();
    ctx.arc(24 + ext, -112 + crouch + bob, 9, 0, Math.PI * 2);
    ctx.fill();
  } else if (f.attack === 'kick') {
    const ext = Math.sin(Math.min(f.attackT, 10) / 10 * Math.PI) * 58;
    ctx.strokeStyle = D;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(4, -74 + crouch);
    ctx.lineTo(18 + ext, -96);
    ctx.stroke();
    ctx.fillStyle = def.skin;
    ctx.beginPath();
    ctx.arc(22 + ext, -96, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = C;
    ctx.beginPath();
    ctx.moveTo(6, -118 + crouch + bob);
    ctx.lineTo(24, -100 + crouch);
    ctx.stroke();
  } else if (f.attack === 'special') {
    const glow = Math.sin(Math.min(f.attackT, 11) / 11 * Math.PI);
    ctx.strokeStyle = C;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(8, -116 + crouch + bob);
    ctx.lineTo(30, -108 + crouch + bob);
    ctx.stroke();
    ctx.save();
    ctx.shadowColor = def.boltColor;
    ctx.shadowBlur = 20;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(36, -108 + crouch + bob, 6 + glow * 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else {
    // Guard / block pose.
    ctx.strokeStyle = C;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(8, -116 + crouch + bob);
    ctx.lineTo(f.state === 'block' ? 34 : 24, f.state === 'block' ? -118 + crouch + bob : -96 + crouch + bob);
    ctx.stroke();
    ctx.fillStyle = def.skin;
    ctx.beginPath();
    ctx.arc(f.state === 'block' ? 36 : 26, f.state === 'block' ? -118 + crouch + bob : -96 + crouch + bob, 8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Hit flash starburst.
  if (f.state === 'hit') {
    ctx.save();
    ctx.globalAlpha = 0.55;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 12, -108 + Math.sin(a) * 12);
      ctx.lineTo(Math.cos(a) * 34, -108 + Math.sin(a) * 34);
      ctx.stroke();
    }
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, -108, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // Name tag.
  ctx.save();
  ctx.translate(f.x, f.y - 252);
  ctx.font = 'bold 13px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fillRect(-36, -15, 72, 18);
  ctx.fillStyle = f.def.color;
  ctx.fillText(f.name, 0, -2);
  ctx.restore();
}

export function drawFighter(ctx, f, t) {
  drawFighterBody(ctx, f, t);
}

function drawMeterBar(ctx, x, y, w, frac, color, flip) {
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillRect(x - 1, y - 1, w + 2, 10);
  ctx.fillStyle = '#101a2e';
  ctx.fillRect(x, y, w, 8);
  const fw = w * clamp(frac, 0, 1);
  ctx.fillStyle = color;
  if (!flip) ctx.fillRect(x, y, fw, 8);
  else ctx.fillRect(x + w - fw, y, fw, 8);
  if (frac >= 1) {
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 9px Arial, sans-serif';
    ctx.textAlign = flip ? 'right' : 'left';
    ctx.fillText('MAX', flip ? x + w : x, y + 20);
  }
}

function drawHealthBar(ctx, x, y, w, frac, ghostFrac, color, flip) {
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillRect(x - 2, y - 2, w + 4, 30);
  ctx.fillStyle = '#3a0d16';
  ctx.fillRect(x, y, w, 26);
  const gw = w * clamp(ghostFrac, 0, 1);
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  if (!flip) ctx.fillRect(x, y, gw, 26);
  else ctx.fillRect(x + w - gw, y, gw, 26);
  const fw = w * clamp(frac, 0, 1);
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  if (!flip) {
    grad.addColorStop(0, '#ffd94d');
    grad.addColorStop(1, color);
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, fw, 26);
  } else {
    grad.addColorStop(0, color);
    grad.addColorStop(1, '#ffd94d');
    ctx.fillStyle = grad;
    ctx.fillRect(x + w - fw, y, fw, 26);
  }
}

export function drawHUD(ctx, match) {
  const p1 = match.p1;
  const p2 = match.p2;
  drawHealthBar(ctx, 60, 34, 480, p1.hp / 100, match.shownHp[0] / 100, '#ff2e63', false);
  drawHealthBar(ctx, 740, 34, 480, p2.hp / 100, match.shownHp[1] / 100, '#ff2e63', true);
  drawMeterBar(ctx, 60, 70, 480, p1.meter / 100, p1.def.color, false);
  drawMeterBar(ctx, 740, 70, 480, p2.meter / 100, p2.def.color, true);

  // Timer.
  ctx.fillStyle = '#0d0716';
  ctx.beginPath();
  ctx.arc(640, 52, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffd94d';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = match.timer <= 10 ? '#ff5a4e' : '#ffffff';
  ctx.font = 'bold 34px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(match.timer), 640, 54);

  // Names and round pips.
  ctx.font = 'bold 22px Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = p1.def.color;
  ctx.fillText('P1  ' + p1.name, 60, 104);
  ctx.textAlign = 'right';
  ctx.fillStyle = p2.def.color;
  ctx.fillText(p2.name + '  P2', 1220, 104);
  ctx.textAlign = 'center';
  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = i < p1.wins ? '#ffd94d' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(170 + i * 26, 100, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = i < p2.wins ? '#ffd94d' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(1110 - i * 26, 100, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.textBaseline = 'alphabetic';

  // Combo readout.
  if (p1.combo >= 2) {
    ctx.fillStyle = '#ffd94d';
    ctx.font = '900 30px Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(p1.combo + ' HITS', 60, 150);
  }
  if (p2.combo >= 2) {
    ctx.fillStyle = '#ffd94d';
    ctx.font = '900 30px Arial, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(p2.combo + ' HITS', 1220, 150);
  }
}

export function drawBanner(ctx, text, sub) {
  if (!text) return;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.shadowColor = '#ff2e88';
  ctx.shadowBlur = 30;
  ctx.fillStyle = '#ffffff';
  ctx.font = "900 72px 'Arial Black', Arial, sans-serif";
  ctx.fillText(text, 640, 300);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 24px Arial, sans-serif';
  if (sub) ctx.fillText(sub, 640, 344);
  ctx.restore();
}

export function drawTitle(ctx, match, t) {
  ctx.fillStyle = 'rgba(5,3,16,0.55)';
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.shadowColor = '#ff2e88';
  ctx.shadowBlur = 40;
  ctx.fillStyle = '#ffffff';
  ctx.font = "900 104px 'Arial Black', Arial, sans-serif";
  ctx.fillText('NEON FIST', 640, 240);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 25px Arial, sans-serif';
  ctx.fillText('T W O - P L A Y E R   F I G H T I N G   G A M E', 640, 292);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px Arial, sans-serif';
  if (match.frozen || Math.sin(t * 0.08) > -0.2) ctx.fillText('PICK A MODE — OR PRESS 1, 2 OR D', 640, 372);

  for (const b of TITLE_BUTTONS) {
    const hover = match.mouse.x >= b.x && match.mouse.x <= b.x + b.w
      && match.mouse.y >= b.y && match.mouse.y <= b.y + b.h;
    ctx.fillStyle = hover ? 'rgba(25,227,255,0.25)' : 'rgba(10,14,30,0.85)';
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.strokeStyle = hover ? '#19e3ff' : '#ffd94d';
    ctx.lineWidth = 2;
    ctx.strokeRect(b.x, b.y, b.w, b.h);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 22px Arial, sans-serif';
    ctx.fillText(b.label, b.x + b.w / 2, b.y + 35);
  }

  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = '16px Arial, sans-serif';
  ctx.fillText('P1: A/D move · W jump · S block · F punch · G kick · H bolt', 640, 512);
  ctx.fillText('P2: ←/→ move · ↑ jump · ↓ block · K punch · L kick · ; bolt', 640, 540);
  ctx.fillText('First to 2 rounds wins · 60 second rounds · M mute · R rematch', 640, 576);
  ctx.restore();
}

export function drawMatchEnd(ctx, match) {
  const w = match.p1.wins >= 2 ? match.p1 : match.p2;
  ctx.fillStyle = 'rgba(5,3,16,0.6)';
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.shadowColor = w.def.color;
  ctx.shadowBlur = 40;
  ctx.fillStyle = '#ffffff';
  ctx.font = "900 84px 'Arial Black', Arial, sans-serif";
  ctx.fillText(w.name + ' WINS!', 640, 300);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 24px Arial, sans-serif';
  ctx.fillText('PRESS ENTER OR CLICK TO REMATCH', 640, 350);
  ctx.restore();
}

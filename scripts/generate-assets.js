/**
 * Phonics Racer — Asset Generator
 *
 * Generates:
 *   assets/icon.png            (1024x1024) App store icon
 *   assets/adaptive-icon.png   (1024x1024) Android adaptive icon foreground
 *   assets/splash-icon.png     (512x512)   Splash screen graphic
 *   assets/sounds/correct.wav             Correct letter collected
 *   assets/sounds/wrong.wav               Wrong letter collected
 *   assets/sounds/level_up.wav            Next letter unlocked
 *   assets/sounds/world_complete.wav      World finished
 *   assets/sounds/countdown.wav           3-2-1 countdown tick
 *   assets/sounds/star_collect.wav        Star sparkle
 *
 * Run:  node scripts/generate-assets.js
 */

'use strict';

const { createCanvas } = require('@napi-rs/canvas');
const fs   = require('fs');
const path = require('path');
const zlib = require('zlib');

const ROOT   = path.join(__dirname, '..');
const ASSETS = path.join(ROOT, 'assets');
const SOUNDS = path.join(ASSETS, 'sounds');
fs.mkdirSync(ASSETS, { recursive: true });
fs.mkdirSync(SOUNDS, { recursive: true });

// ─── Canvas helpers ───────────────────────────────────────────────────────────

function fillCircle(ctx, cx, cy, r) {
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
}

function fillRoundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
  ctx.fill();
}

function strokeRoundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
  ctx.stroke();
}

// ─── Icon drawing (shared by icon.png and adaptive-icon.png) ─────────────────

function drawBackground(ctx, W, H) {
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0,   '#0D0620');
  bg.addColorStop(0.45,'#3B1A6B');
  bg.addColorStop(1,   '#1A0A2E');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
}

function drawStars(ctx, W, H) {
  const positions = [
    [70, 70, 5], [210, 35, 4], [380, 55, 3], [600, 25, 5],
    [780, 60, 4], [930, 40, 5], [60, 200, 3], [960, 220, 3],
    [160, 460, 3], [870, 430, 3], [990, 130, 4],
  ];
  for (const [x, y, r] of positions) {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    fillCircle(ctx, x, y, r);
  }
  // Gold stars
  for (const [x, y, r] of [[140, 110, 6], [900, 90, 6], [50, 380, 5], [974, 360, 5]]) {
    ctx.fillStyle = '#FFD700';
    fillCircle(ctx, x, y, r);
  }
}

function drawLetterBubble(ctx, cx, cy, radius, bgColor, letter) {
  // Drop shadow
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  fillCircle(ctx, cx + 7, cy + 9, radius);

  // Main bubble
  const grad = ctx.createRadialGradient(cx - radius * 0.3, cy - radius * 0.3, radius * 0.05, cx, cy, radius);
  grad.addColorStop(0, lighten(bgColor, 0.25));
  grad.addColorStop(1, bgColor);
  ctx.fillStyle = grad;
  fillCircle(ctx, cx, cy, radius);

  // Shine
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  fillCircle(ctx, cx - radius * 0.28, cy - radius * 0.32, radius * 0.38);

  // Letter text
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `900 ${Math.round(radius * 1.15)}px Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,0.3)';
  ctx.shadowBlur = 8;
  ctx.fillText(letter, cx, cy + radius * 0.07);
  ctx.shadowBlur = 0;
}

function drawRoad(ctx, W) {
  // Road surface
  ctx.fillStyle = '#1E2B36';
  fillRoundRect(ctx, 120, 590, W - 240, 310, 22);

  // Yellow kerb stripes left
  ctx.fillStyle = '#F4C430';
  fillRoundRect(ctx, 120, 590, 10, 310, 5);
  fillRoundRect(ctx, W - 130, 590, 10, 310, 5);

  // Centre dashes
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 9;
  ctx.setLineDash([55, 38]);
  ctx.beginPath();
  ctx.moveTo(W / 2, 600);
  ctx.lineTo(W / 2, 890);
  ctx.stroke();
  ctx.setLineDash([]);

  // Lane lines (subtle)
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 4;
  ctx.setLineDash([40, 30]);
  for (const x of [W * 0.3, W * 0.7]) {
    ctx.beginPath();
    ctx.moveTo(x, 600);
    ctx.lineTo(x, 890);
    ctx.stroke();
  }
  ctx.setLineDash([]);
}

function drawCar(ctx, cx, cy, canvasW) {
  const W = canvasW ?? cx * 2;
  const BW = 230, BH = 148;
  const bx = cx - BW / 2, by = cy - BH / 2;

  // Car shadow
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  fillRoundRect(ctx, bx + 10, by + 10, BW, BH, 18);

  // Body gradient
  const bodyGrad = ctx.createLinearGradient(bx, by, bx, by + BH);
  bodyGrad.addColorStop(0, '#F1684A');
  bodyGrad.addColorStop(1, '#C0392B');
  ctx.fillStyle = bodyGrad;
  fillRoundRect(ctx, bx, by, BW, BH, 18);

  // Roof
  const RW = 148, RH = 72;
  const rx = cx - RW / 2, ry = by - RH + 12;
  const roofGrad = ctx.createLinearGradient(rx, ry, rx, ry + RH);
  roofGrad.addColorStop(0, '#C0392B');
  roofGrad.addColorStop(1, '#A93226');
  ctx.fillStyle = roofGrad;
  fillRoundRect(ctx, rx, ry, RW, RH, 16);

  // Windows
  ctx.fillStyle = '#B3E5FC';
  ctx.globalAlpha = 0.9;
  fillRoundRect(ctx, rx + 8,  ry + 8, 56, 48, 7);
  fillRoundRect(ctx, rx + 84, ry + 8, 56, 48, 7);
  ctx.globalAlpha = 1.0;

  // Window reflections
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  fillRoundRect(ctx, rx + 12, ry + 10, 22, 16, 4);
  fillRoundRect(ctx, rx + 88, ry + 10, 22, 16, 4);

  // Headlights
  ctx.fillStyle = '#FFFDE7';
  ctx.shadowColor = '#FFD700';
  ctx.shadowBlur = 12;
  fillRoundRect(ctx, bx + 8,  by + BH - 36, 40, 26, 8);
  fillRoundRect(ctx, bx + BW - 48, by + BH - 36, 40, 26, 8);
  ctx.shadowBlur = 0;

  // Grille
  ctx.fillStyle = '#2C3E50';
  fillRoundRect(ctx, bx + 70, by + BH - 34, 90, 20, 6);

  // Exhaust pipes
  ctx.fillStyle = '#7F8C8D';
  fillRoundRect(ctx, bx - 12, by + BH - 24, 18, 10, 4);

  // Wheels
  const wheelY = by + BH + 18;
  for (const wx of [cx - 80, cx + 80]) {
    // Tyre shadow
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    fillCircle(ctx, wx + 4, wheelY + 4, 40);
    // Tyre
    ctx.fillStyle = '#1C2833';
    fillCircle(ctx, wx, wheelY, 40);
    // Rim
    const rimGrad = ctx.createRadialGradient(wx - 8, wheelY - 8, 2, wx, wheelY, 26);
    rimGrad.addColorStop(0, '#BDC3C7');
    rimGrad.addColorStop(1, '#7F8C8D');
    ctx.fillStyle = rimGrad;
    fillCircle(ctx, wx, wheelY, 26);
    // Spokes
    ctx.strokeStyle = '#95A5A6';
    ctx.lineWidth = 5;
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 3) {
      ctx.beginPath();
      ctx.moveTo(wx + Math.cos(a) * 6, wheelY + Math.sin(a) * 6);
      ctx.lineTo(wx + Math.cos(a) * 22, wheelY + Math.sin(a) * 22);
      ctx.stroke();
    }
    // Hub
    ctx.fillStyle = '#ECF0F1';
    fillCircle(ctx, wx, wheelY, 8);
  }

  // Speed lines (motion blur effect)
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 5;
  for (let i = 0; i < 5; i++) {
    const ly = by + 20 + i * 26;
    ctx.beginPath(); ctx.moveTo(140, ly); ctx.lineTo(bx - 20, ly); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(bx + BW + 20, ly); ctx.lineTo(W - 140, ly); ctx.stroke();
  }
}

function drawTitleText(ctx, W, H) {
  // "PHONICS" label
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 16;
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 82px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('PHONICS', W / 2, H - 90);

  // "RACER" in gold
  ctx.fillStyle = '#FFD700';
  ctx.font = '900 60px Arial, sans-serif';
  ctx.fillText('R A C E R', W / 2, H - 26);
  ctx.shadowBlur = 0;

  // Finish flag dots decoration
  const flagY = H - 58;
  const flagX = [W / 2 - 190, W / 2 + 190];
  for (const fx of flagX) {
    ctx.fillStyle = '#FFFFFF';
    fillCircle(ctx, fx, flagY, 10);
  }
}

// Simple colour lightening helper
function lighten(hex, amount) {
  const num = parseInt(hex.replace('#', ''), 16);
  const r = Math.min(255, (num >> 16) + Math.round(255 * amount));
  const g = Math.min(255, ((num >> 8) & 0xff) + Math.round(255 * amount));
  const b = Math.min(255, (num & 0xff) + Math.round(255 * amount));
  return `rgb(${r},${g},${b})`;
}

// ─── Generate icon.png ────────────────────────────────────────────────────────

function generateIcon() {
  const W = 1024, H = 1024;
  const canvas = createCanvas(W, H);
  const ctx    = canvas.getContext('2d');

  drawBackground(ctx, W, H);
  drawStars(ctx, W, H);

  // Letter bubbles
  drawLetterBubble(ctx, 195, 295, 112, '#FF6B6B', 'A');
  drawLetterBubble(ctx, 512, 188, 112, '#FF8C00', 'B');
  drawLetterBubble(ctx, 829, 295, 112, '#4D96FF', 'C');

  // Road
  drawRoad(ctx, W);

  // Car on road
  drawCar(ctx, W / 2, 700, W);

  // Title
  drawTitleText(ctx, W, H);

  fs.writeFileSync(path.join(ASSETS, 'icon.png'), canvas.toBuffer('image/png'));
  console.log('✅  icon.png');
}

// ─── Generate adaptive-icon.png (foreground layer, opaque bg) ─────────────────

function generateAdaptiveIcon() {
  // Android adaptive icons: foreground drawn over the bg color from app.json (#6B3FA0)
  // The safe zone is the inner 66% — keep important content inside
  const W = 1024, H = 1024;
  const canvas = createCanvas(W, H);
  const ctx    = canvas.getContext('2d');

  // Transparent background so app.json backgroundColor shows through
  ctx.clearRect(0, 0, W, H);

  // Scale content to fit safe zone (inner 72%)
  ctx.save();
  ctx.translate(W / 2, H / 2);
  ctx.scale(0.72, 0.72);
  ctx.translate(-W / 2, -H / 2);

  drawStars(ctx, W, H);
  drawLetterBubble(ctx, 195, 280, 110, '#FF6B6B', 'A');
  drawLetterBubble(ctx, 512, 175, 110, '#FF8C00', 'B');
  drawLetterBubble(ctx, 829, 280, 110, '#4D96FF', 'C');
  drawRoad(ctx, W);
  drawCar(ctx, W / 2, 695, W);

  ctx.restore();

  // Title (outside scale so it stays readable)
  drawTitleText(ctx, W, H);

  fs.writeFileSync(path.join(ASSETS, 'adaptive-icon.png'), canvas.toBuffer('image/png'));
  console.log('✅  adaptive-icon.png');
}

// ─── Generate splash-icon.png ─────────────────────────────────────────────────

function generateSplashIcon() {
  const W = 512, H = 512;
  const canvas = createCanvas(W, H);
  const ctx    = canvas.getContext('2d');

  // Transparent — splash backgroundColor is set in app.json
  ctx.clearRect(0, 0, W, H);

  // Outer glow ring
  ctx.strokeStyle = 'rgba(255,215,0,0.4)';
  ctx.lineWidth = 12;
  strokeRoundRect(ctx, 30, 30, W - 60, H - 60, 60);

  // Three letter bubbles
  drawLetterBubble(ctx, 90,  148, 58, '#FF6B6B', 'A');
  drawLetterBubble(ctx, 256, 100, 58, '#FF8C00', 'B');
  drawLetterBubble(ctx, 422, 148, 58, '#4D96FF', 'C');

  // Road strip
  ctx.fillStyle = '#1E2B36';
  fillRoundRect(ctx, 40, 260, W - 80, 140, 12);
  ctx.fillStyle = '#F4C430';
  fillRoundRect(ctx, 40,  260, 6, 140, 3);
  fillRoundRect(ctx, W - 46, 260, 6, 140, 3);
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 5;
  ctx.setLineDash([28, 20]);
  ctx.beginPath(); ctx.moveTo(W / 2, 268); ctx.lineTo(W / 2, 392); ctx.stroke();
  ctx.setLineDash([]);

  // Mini car
  drawCar(ctx, W / 2, 318, W);

  // App name
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 48px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.shadowColor = 'rgba(0,0,0,0.4)';
  ctx.shadowBlur = 8;
  ctx.fillText('PHONICS', W / 2, 452);
  ctx.fillStyle = '#FFD700';
  ctx.font = '900 36px Arial, sans-serif';
  ctx.fillText('R A C E R', W / 2, 496);
  ctx.shadowBlur = 0;

  fs.writeFileSync(path.join(ASSETS, 'splash-icon.png'), canvas.toBuffer('image/png'));
  console.log('✅  splash-icon.png');
}

// ─── WAV Sound Generation ─────────────────────────────────────────────────────

const SAMPLE_RATE = 44100;

function writeWav(filePath, samples) {
  const n = samples.length;
  const buf = Buffer.alloc(44 + n * 2);
  buf.write('RIFF', 0, 'ascii');
  buf.writeUInt32LE(36 + n * 2, 4);
  buf.write('WAVE', 8, 'ascii');
  buf.write('fmt ', 12, 'ascii');
  buf.writeUInt32LE(16, 16);           // chunk size
  buf.writeUInt16LE(1, 20);            // PCM
  buf.writeUInt16LE(1, 22);            // mono
  buf.writeUInt32LE(SAMPLE_RATE, 24);
  buf.writeUInt32LE(SAMPLE_RATE * 2, 28); // byte rate
  buf.writeUInt16LE(2, 32);            // block align
  buf.writeUInt16LE(16, 34);           // bits per sample
  buf.write('data', 36, 'ascii');
  buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) {
    buf.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(samples[i]))), 44 + i * 2);
  }
  fs.writeFileSync(filePath, buf);
}

// Concatenate Float32Array segments
function concat(...arrays) {
  const total = arrays.reduce((s, a) => s + a.length, 0);
  const out = new Float32Array(total);
  let off = 0;
  for (const a of arrays) { out.set(a, off); off += a.length; }
  return out;
}

function silence(ms) {
  return new Float32Array(Math.floor(SAMPLE_RATE * ms / 1000));
}

// Sine wave tone with ADSR envelope
function tone(freq, ms, { amplitude = 0.75, attackMs = 8, decayMs = 30, sustain = 0.7, releaseMs = 50 } = {}) {
  const n       = Math.floor(SAMPLE_RATE * ms / 1000);
  const attack  = Math.floor(SAMPLE_RATE * attackMs  / 1000);
  const decay   = Math.floor(SAMPLE_RATE * decayMs   / 1000);
  const release = Math.floor(SAMPLE_RATE * releaseMs / 1000);
  const out     = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const s = Math.sin(2 * Math.PI * freq * i / SAMPLE_RATE);
    let env;
    if (i < attack) {
      env = i / attack;
    } else if (i < attack + decay) {
      env = 1 - (1 - sustain) * (i - attack) / decay;
    } else if (i < n - release) {
      env = sustain;
    } else {
      env = sustain * (1 - (i - (n - release)) / release);
    }
    out[i] = s * Math.max(0, env) * amplitude * 32767;
  }
  return out;
}

// Frequency sweep (portamento / pitch slide)
function sweep(freqStart, freqEnd, ms, { amplitude = 0.7, releaseMs = 60 } = {}) {
  const n       = Math.floor(SAMPLE_RATE * ms / 1000);
  const release = Math.floor(SAMPLE_RATE * releaseMs / 1000);
  const out     = new Float32Array(n);
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const t    = i / n;
    const freq = freqStart + (freqEnd - freqStart) * t;
    phase     += (2 * Math.PI * freq) / SAMPLE_RATE;
    const env  = i >= n - release ? (1 - (i - (n - release)) / release) : 1;
    out[i]     = Math.sin(phase) * env * amplitude * 32767;
  }
  return out;
}

// Mix two arrays together (harmony / chord)
function mix(...arrays) {
  const n   = Math.max(...arrays.map((a) => a.length));
  const out = new Float32Array(n);
  for (const a of arrays) {
    for (let i = 0; i < a.length; i++) out[i] += a[i] / arrays.length;
  }
  return out;
}

// ── correct.wav  (bright two-note chime: C6 + E6) ────────────────────────────
function generateCorrect() {
  const C6 = 1046.50, E6 = 1318.51, G6 = 1567.98;
  const ding = mix(
    tone(C6, 300, { attackMs: 5, decayMs: 20, sustain: 0.5, releaseMs: 180, amplitude: 0.55 }),
    tone(E6, 300, { attackMs: 5, decayMs: 20, sustain: 0.5, releaseMs: 180, amplitude: 0.55 }),
    tone(G6, 300, { attackMs: 5, decayMs: 20, sustain: 0.5, releaseMs: 180, amplitude: 0.35 }),
  );
  writeWav(path.join(SOUNDS, 'correct.wav'), ding);
  console.log('✅  sounds/correct.wav');
}

// ── wrong.wav  (descending buzz) ─────────────────────────────────────────────
function generateWrong() {
  const buzz = sweep(280, 95, 280, { amplitude: 0.65, releaseMs: 80 });
  // Add a second lower harmonic for texture
  const harm = sweep(140, 47, 280, { amplitude: 0.25, releaseMs: 80 });
  const mixed = mix(buzz, harm);
  writeWav(path.join(SOUNDS, 'wrong.wav'), mixed);
  console.log('✅  sounds/wrong.wav');
}

// ── level_up.wav  (ascending triad: C5 → E5 → G5) ───────────────────────────
function generateLevelUp() {
  const C5 = 523.25, E5 = 659.26, G5 = 784.00;
  const opts = { attackMs: 5, decayMs: 15, sustain: 0.65, releaseMs: 55, amplitude: 0.7 };
  const samples = concat(
    tone(C5, 110, opts), silence(10),
    tone(E5, 110, opts), silence(10),
    tone(G5, 200, { ...opts, releaseMs: 150 }),
  );
  writeWav(path.join(SOUNDS, 'level_up.wav'), samples);
  console.log('✅  sounds/level_up.wav');
}

// ── world_complete.wav  (victory fanfare: C4-E4-G4-C5) ───────────────────────
function generateWorldComplete() {
  const C4 = 261.63, E4 = 329.63, G4 = 392.00, C5 = 523.25, E5 = 659.26;
  const opts = { attackMs: 10, decayMs: 25, sustain: 0.7, releaseMs: 80, amplitude: 0.65 };
  const chord = mix(
    tone(C5, 600, { ...opts, releaseMs: 380 }),
    tone(E5, 600, { ...opts, releaseMs: 380 }),
  );
  const samples = concat(
    tone(C4, 100, opts), silence(20),
    tone(E4, 100, opts), silence(20),
    tone(G4, 100, opts), silence(20),
    tone(C5, 120, opts), silence(15),
    chord,
  );
  writeWav(path.join(SOUNDS, 'world_complete.wav'), samples);
  console.log('✅  sounds/world_complete.wav');
}

// ── countdown.wav  (crisp metronome tick at 880 Hz) ──────────────────────────
function generateCountdown() {
  const tick = tone(880, 70, { attackMs: 2, decayMs: 10, sustain: 0.3, releaseMs: 40, amplitude: 0.7 });
  writeWav(path.join(SOUNDS, 'countdown.wav'), tick);
  console.log('✅  sounds/countdown.wav');
}

// ── star_collect.wav  (magical sparkle sweep up) ─────────────────────────────
function generateStarCollect() {
  const sparkle = sweep(600, 2200, 320, { amplitude: 0.6, releaseMs: 120 });
  // Overlay a high ping
  const ping = tone(2093, 200, { attackMs: 3, decayMs: 20, sustain: 0.3, releaseMs: 150, amplitude: 0.35 });
  const n   = Math.max(sparkle.length, ping.length);
  const out = new Float32Array(n);
  for (let i = 0; i < sparkle.length; i++) out[i] += sparkle[i] * 0.7;
  for (let i = 0; i < ping.length;    i++) out[i] += ping[i]    * 0.5;
  writeWav(path.join(SOUNDS, 'star_collect.wav'), out);
  console.log('✅  sounds/star_collect.wav');
}

// ─── Run all generators ───────────────────────────────────────────────────────

console.log('\n🎨  Generating Phonics Racer assets...\n');

try {
  generateIcon();
  generateAdaptiveIcon();
  generateSplashIcon();
  generateCorrect();
  generateWrong();
  generateLevelUp();
  generateWorldComplete();
  generateCountdown();
  generateStarCollect();

  console.log('\n🏁  All assets generated successfully!\n');
  console.log('   assets/icon.png');
  console.log('   assets/adaptive-icon.png');
  console.log('   assets/splash-icon.png');
  console.log('   assets/sounds/correct.wav');
  console.log('   assets/sounds/wrong.wav');
  console.log('   assets/sounds/level_up.wav');
  console.log('   assets/sounds/world_complete.wav');
  console.log('   assets/sounds/countdown.wav');
  console.log('   assets/sounds/star_collect.wav\n');
} catch (err) {
  console.error('❌  Generation failed:', err.message);
  process.exit(1);
}

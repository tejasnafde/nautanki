// Generates every sound effect as a small 16-bit mono WAV in assets/sfx.
// Source of the sounds: this script (synthesised tones), so they are original.
// Run: node scripts/gen-sfx.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RATE = 22050;
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'sfx');
mkdirSync(OUT, { recursive: true });

const wave = { sine: (p) => Math.sin(2 * Math.PI * p), square: (p) => (p % 1 < 0.5 ? 1 : -1) * 0.6, saw: (p) => (2 * (p % 1) - 1) * 0.7, tri: (p) => 1 - 4 * Math.abs((p % 1) - 0.5) };

// notes: [start ms, frequency Hz, length ms, wave, volume]
function render(notes) {
  const total = Math.max(...notes.map(([at, , ms]) => at + ms)) + 30;
  const buf = new Float32Array(Math.ceil((total / 1000) * RATE));
  for (const [at, f, ms, type = 'square', vol = 0.5] of notes) {
    const n = Math.floor((ms / 1000) * RATE), off = Math.floor((at / 1000) * RATE);
    for (let i = 0; i < n; i++) {
      const env = Math.min(1, i / 60) * Math.exp((-5 * i) / n);
      buf[off + i] += wave[type]((f * i) / RATE) * env * vol;
    }
  }
  return buf;
}

function save(name, notes) {
  const buf = render(notes), data = Buffer.alloc(44 + buf.length * 2);
  data.write('RIFF', 0); data.writeUInt32LE(36 + buf.length * 2, 4); data.write('WAVEfmt ', 8);
  data.writeUInt32LE(16, 16); data.writeUInt16LE(1, 20); data.writeUInt16LE(1, 22);
  data.writeUInt32LE(RATE, 24); data.writeUInt32LE(RATE * 2, 28); data.writeUInt16LE(2, 32); data.writeUInt16LE(16, 34);
  data.write('data', 36); data.writeUInt32LE(buf.length * 2, 40);
  buf.forEach((v, i) => data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32000), 44 + i * 2));
  writeFileSync(join(OUT, `${name}.wav`), data);
  console.log(name, data.length);
}

save('tap', [[0, 620, 60, 'tri', 0.5]]);
save('count', [[0, 440, 150, 'square', 0.45]]);
save('go', [[0, 880, 380, 'square', 0.5]]);
save('ok', [[0, 880, 100, 'square', 0.45], [90, 1320, 180, 'square', 0.45]]);
save('pass', [[0, 200, 240, 'saw', 0.5]]);
save('tick', [[0, 700, 80, 'square', 0.4]]);
save('time', [[0, 330, 650, 'saw', 0.6]]);
save('land', [[0, 660, 280, 'tri', 0.7]]);
save('jackpot', [[0, 660, 110, 'tri', 0.7], [110, 880, 110, 'tri', 0.7], [220, 1320, 420, 'tri', 0.7]]);
save('shutter', [[0, 170, 130, 'saw', 0.3]]);
save('caught', [[0, 660, 130, 'square', 0.5], [120, 990, 320, 'square', 0.5]]);
save('escaped', [[0, 150, 520, 'saw', 0.6]]);
save('innocent', [[0, 200, 400, 'saw', 0.5]]);

// The whole spin as one file: a tick at every number change. Same numbers as spinDelays() in src/logic.ts.
const ticks = []; let at = 0;
for (let d = 45; d <= 300; d *= 1.17) { ticks.push([at, 300 + 2000 / d, 35, 'square', 0.3]); at += Math.round(d); }
save('spin', ticks);
// Drumroll before the imposter reveal: heartbeats that come sooner each time. Same times as BEATS in src/screens/Imposter.tsx.
save('drum', [0, 650, 1200, 1650, 2000, 2280].map((ms, k) => [ms, 90 + k * 12, 150, 'sine', 0.9]));

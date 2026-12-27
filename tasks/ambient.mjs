// Generates the music bed and sound effects for the MindEase demo video (no downloads, no licences).
//   node tasks/ambient.mjs  -> video-assets/audio/{pad,chime}.wav
//   pad.wav is one 32 s chord cycle that repeats seamlessly (every frequency is a whole number of cycles per 32 s).
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const out = "video-assets/audio";
mkdirSync(out, { recursive: true });
const SR = 24000;

function wav(samples) {
  const buf = Buffer.alloc(44 + samples.length * 2);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + samples.length * 2, 4);
  buf.write("WAVEfmt ", 8);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(samples.length * 2, 40);
  for (let i = 0; i < samples.length; i++) buf.writeInt16LE(Math.max(-1, Math.min(1, samples[i])) * 32000, 44 + i * 2);
  return buf;
}

const TAU = Math.PI * 2;
const hz = (m) => 440 * 2 ** ((m - 69) / 12);

const CHORDS = [
  [45, 52, 57, 60, 64],
  [41, 48, 53, 57, 60],
  [48, 55, 60, 64, 67],
  [43, 50, 55, 59, 62],
];
const LEN = 32;
const CH = 8;
const snap = (f) => Math.round(f * LEN) / LEN;
const pad = new Float32Array(SR * LEN);
for (let i = 0; i < pad.length; i++) {
  const t = i / SR;
  const pos = t / CH;
  const a = Math.floor(pos) % CHORDS.length;
  const b = (a + 1) % CHORDS.length;
  const x = pos - Math.floor(pos);
  const mix = x < 0.75 ? 0 : 0.5 - 0.5 * Math.cos(Math.PI * ((x - 0.75) / 0.25));
  let s = 0;
  for (const [set, w] of [[CHORDS[a], 1 - mix], [CHORDS[b], mix]]) {
    if (w <= 0) continue;
    set.forEach((m, k) => {
      const f = snap(hz(m));
      const trem = 0.8 + 0.2 * Math.sin(TAU * snap(0.11 + k * 0.017) * t + k);
      s += w * trem * (Math.sin(TAU * f * t) + 0.35 * Math.sin(TAU * snap(f * 2.003) * t) + 0.12 * Math.sin(TAU * snap(f * 3) * t)) * (k === 0 ? 1.2 : 0.7);
    });
  }
  pad[i] = s / 9;
}
writeFileSync(join(out, "pad.wav"), wav(pad));

const chime = new Float32Array(SR * 2.4);
const partials = [[1, 1, 2.2], [2.0, 0.6, 2.8], [2.76, 0.45, 3.4], [5.4, 0.25, 5], [8.93, 0.12, 7]];
for (let i = 0; i < chime.length; i++) {
  const t = i / SR;
  let s = 0;
  for (const [r, a, d] of partials) s += a * Math.sin(TAU * 880 * r * t) * Math.exp(-d * t);
  chime[i] = (s / 2.2) * Math.min(1, t / 0.004);
}
writeFileSync(join(out, "chime.wav"), wav(chime));

console.log("wrote pad.wav, chime.wav to", out);

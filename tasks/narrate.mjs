// Narration for the demo video: Microsoft Edge neural voices via msedge-tts (a synthetic voice; disclosed in DEVPOST.md).
//   node tasks/narrate.mjs             -> video-assets/audio/<id>.mp3 and src/remotion/timing.json = { id: { seconds } }
//   node tasks/narrate.mjs --samples   -> output/voice-samples/<voice>.mp3 (the opening line in each candidate voice, to audition)
// Env: ME_VOICE picks the voice, ME_RATE the speaking rate (default -4%).
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, rmSync, statSync, readdirSync } from "node:fs";
import { join } from "node:path";

const script = JSON.parse(readFileSync("tasks/narration.json", "utf8"));
const CANDIDATES = [
  "en-US-AvaMultilingualNeural",
  "en-US-EmmaMultilingualNeural",
  "en-US-AndrewMultilingualNeural",
  "en-US-BrianMultilingualNeural",
  "en-GB-SoniaNeural",
  "en-GB-RyanNeural",
  "en-AU-NatashaNeural",
];
const VOICES = [process.env.ME_VOICE, ...CANDIDATES].filter(Boolean);
const RATE = process.env.ME_RATE || "-4%";
const KBPS = 96;
const TMP = "video-assets/check/tts-tmp";

async function synth(voice, text) {
  rmSync(TMP, { recursive: true, force: true });
  mkdirSync(TMP, { recursive: true });
  const tts = new MsEdgeTTS();
  await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3, { wordBoundaryEnabled: true });
  await tts.toFile(TMP, text, { rate: RATE });
  const meta = JSON.parse(readFileSync(join(TMP, "metadata.json"), "utf8")).Metadata ?? [];
  const lastEnd = Math.max(0, ...meta.filter((m) => m.Type === "WordBoundary").map((m) => (m.Data.Offset + m.Data.Duration) / 1e7));
  const bytes = statSync(join(TMP, "audio.mp3")).size;
  return { seconds: Math.max((bytes * 8) / (KBPS * 1000), lastEnd + 0.1) };
}

const pause = (ms) => new Promise((r) => setTimeout(r, ms));

async function synthRetry(voice, text, attempts) {
  for (let i = 0; i < attempts; i++) {
    try {
      return await synth(voice, text);
    } catch (e) {
      console.log("  retry", voice, String(e.message).slice(0, 70));
      await pause(1500 + i * 1000);
    }
  }
  return null;
}

if (process.argv.includes("--samples")) {
  const dir = "output/voice-samples";
  mkdirSync(dir, { recursive: true });
  const text = script[0].text + " " + script[1].text;
  for (const v of CANDIDATES) {
    const res = await synthRetry(v, text, 2);
    if (!res) { console.log("skipped (not accepted):", v); continue; }
    copyFileSync(join(TMP, "audio.mp3"), join(dir, v + ".mp3"));
    console.log("sample", v, res.seconds.toFixed(1) + "s");
    await pause(600);
  }
  rmSync(TMP, { recursive: true, force: true });
  process.exit(0);
}

const outDir = "video-assets/audio";
mkdirSync(outDir, { recursive: true });
for (const f of readdirSync(outDir)) if (/\.mp3$/.test(f)) rmSync(join(outDir, f));

const timing = {};
let voiceUsed = null;
for (const clip of script) {
  let res = null;
  for (const v of voiceUsed ? [voiceUsed] : VOICES) {
    res = await synthRetry(v, clip.text, 8);
    if (res) { voiceUsed = v; break; }
  }
  if (!res) throw new Error("could not synthesize " + clip.id);
  await pause(600);
  copyFileSync(join(TMP, "audio.mp3"), join(outDir, clip.id + ".mp3"));
  timing[clip.id] = { seconds: +res.seconds.toFixed(2) };
  console.log(clip.id.padEnd(10), voiceUsed, timing[clip.id].seconds + "s");
}
rmSync(TMP, { recursive: true, force: true });
writeFileSync("src/remotion/timing.json", JSON.stringify(timing, null, 1) + "\n");
const total = Object.values(timing).reduce((a, b) => a + b.seconds, 0);
console.log("narration total", total.toFixed(1) + "s", "voice", voiceUsed, "rate", RATE);
process.exit(0);

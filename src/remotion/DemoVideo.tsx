import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import timing from "./timing.json";

// Demo walkthrough built from real screenshots of the running app (see tasks/screenshot-pages.mjs).
// Everything is inline-styled: the Remotion bundler does not run Tailwind, so utility classes would render as nothing.
//
// Sound: one narration clip per caption (tasks/narration.json -> video-assets/audio/<id>.mp3, synthesized by
// tasks/narrate.mjs, lengths in src/remotion/timing.json), plus a quiet pad and a bell from tasks/ambient.mjs.
// Scene length, caption windows and highlight boxes are all derived from the clip lengths, so they stay in step.

const FPS = 30;
const sec = (n: number) => Math.round(n * FPS);

// Highlight boxes below were measured on the screenshots viewed at 2000px wide; the frame is 1920px.
const K = 1920 / 2000;
const PAD = 8;

const FONT = '"Segoe UI", system-ui, -apple-system, Arial, sans-serif';
const PAPER = "#f3efe6";
const INK = "#1f1d1a";
const MUTED = "#6f695d";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const T = timing as Record<string, { seconds: number }>;
const LEAD = 0.5; // quiet beat at the start of a scene, while it fades in
const GAP = 0.4; // between two clips in the same scene
const TAIL = 0.7; // after the last clip, while the scene fades out

type Cap = { at: number; until: number; text: string };
type Box = { x: number; y: number; w: number; h: number; at: number; until: number };
type Slot = { id: string; start: number; end: number }; // seconds, relative to the scene start
type RawBox = { x: number; y: number; w: number; h: number; from: number; to?: number }; // caption indexes

type Raw =
  | { kind: "title"; id: string }
  | { kind: "lines"; heading?: string; bullets?: boolean; lines: { id: string; text: string; strong?: boolean }[] }
  | { kind: "shot"; src: string; caps: { id: string; text: string }[]; boxes?: RawBox[]; origin?: string; capBottom?: number }
  | { kind: "outro"; id: string };

type Scene =
  | { kind: "title"; dur: number; slots: Slot[] }
  | { kind: "lines"; dur: number; slots: Slot[]; heading?: string; bullets?: boolean; lines: { at: number; text: string; strong?: boolean }[] }
  | { kind: "shot"; dur: number; slots: Slot[]; src: string; caps: Cap[]; boxes: Box[]; origin?: string; capBottom?: number }
  | { kind: "outro"; dur: number; slots: Slot[] };

function slotsFor(ids: string[]) {
  let t = LEAD;
  const slots = ids.map((id) => {
    const start = t;
    const end = start + T[id].seconds;
    t = end + GAP;
    return { id, start, end };
  });
  return { slots, dur: sec(slots[slots.length - 1].end + TAIL) };
}

function compile(r: Raw): Scene {
  if (r.kind === "title" || r.kind === "outro") {
    const { slots, dur } = slotsFor([r.id]);
    return { kind: r.kind, dur, slots };
  }
  if (r.kind === "lines") {
    const { slots, dur } = slotsFor(r.lines.map((l) => l.id));
    return {
      kind: "lines",
      dur,
      slots,
      heading: r.heading,
      bullets: r.bullets,
      lines: r.lines.map((l, i) => ({ at: slots[i].start - 0.1, text: l.text, strong: l.strong })),
    };
  }
  const { slots, dur } = slotsFor(r.caps.map((c) => c.id));
  return {
    kind: "shot",
    dur,
    slots,
    src: r.src,
    origin: r.origin,
    capBottom: r.capBottom,
    caps: r.caps.map((c, i) => ({ at: slots[i].start - 0.15, until: slots[i].end + 0.2, text: c.text })),
    boxes: (r.boxes ?? []).map((b) => ({
      x: b.x,
      y: b.y,
      w: b.w,
      h: b.h,
      at: slots[b.from].start + 0.15,
      until: slots[b.to ?? b.from].end + 0.1,
    })),
  };
}

const RAW: Raw[] = [
  { kind: "title", id: "title" },
  {
    kind: "lines",
    lines: [
      { id: "problem-1", text: "Looking for mental health support near you is harder than it should be." },
      { id: "problem-2", text: "Hotlines, private practices and long-term programs end up in one list." },
      { id: "problem-3", text: "It's often unclear who takes your insurance, or who speaks your language." },
      { id: "problem-4", text: "MindEase tries to be straight about what it knows, and what it doesn't.", strong: true },
    ],
  },
  {
    kind: "shot",
    src: "shots/home.png",
    caps: [
      { id: "home-1", text: "Every page starts with the crisis banner." },
      { id: "home-2", text: "Call or text 988, or text HOME to 741741. No filter hides these." },
      { id: "home-3", text: "They're US numbers, and the banner says so." },
    ],
    boxes: [{ x: 150, y: 8, w: 1290, h: 82, from: 0, to: 2 }],
    origin: "30% 10%",
  },
  {
    kind: "shot",
    src: "shots/home-filled.png",
    caps: [
      { id: "filled-1", text: "Type a city or postal code, and pick a distance." },
      { id: "filled-2", text: "No account. Your location passes through our server and isn't stored." },
    ],
    boxes: [{ x: 866, y: 903, w: 584, h: 62, from: 1 }],
    origin: "50% 70%",
  },
  {
    kind: "shot",
    src: "shots/search-top.png",
    caps: [{ id: "top-1", text: "A real search for Austin, Texas, within 25 km: 15 results from OpenStreetMap." }],
    boxes: [{ x: 153, y: 308, w: 124, h: 42, from: 0 }],
    origin: "20% 30%",
  },
  {
    kind: "shot",
    src: "shots/search-cards.png",
    caps: [
      { id: "cards-1", text: "Languages and insurance read “Not stated” when the source doesn't say." },
      { id: "cards-2", text: "Each card links to its OpenStreetMap page, and says when a verification date isn't known." },
    ],
    boxes: [
      { x: 676, y: 394, w: 426, h: 42, from: 0 },
      { x: 674, y: 486, w: 344, h: 56, from: 1 },
    ],
    origin: "60% 30%",
  },
  {
    kind: "shot",
    src: "shots/search-cards-2.png",
    caps: [
      { id: "cards2-1", text: "Hours and phone numbers show up when the source lists them." },
      { id: "cards2-2", text: "Filters keep places that don't say, rather than dropping them." },
    ],
    boxes: [
      { x: 1046, y: 374, w: 224, h: 40, from: 0 },
      { x: 178, y: 712, w: 404, h: 306, from: 1 },
    ],
    origin: "50% 40%",
  },
  {
    kind: "shot",
    src: "shots/crisis.png",
    caps: [
      { id: "crisis-1", text: "The Crisis Help page lists the lines in full." },
      { id: "crisis-2", text: "Tags show who each one serves: veterans, Spanish speakers, Deaf callers." },
    ],
    boxes: [{ x: 464, y: 698, w: 424, h: 44, from: 1 }],
    origin: "40% 50%",
  },
  {
    kind: "shot",
    src: "shots/checkin.png",
    caps: [
      { id: "checkin-1", text: "A 1 to 10 slider and an optional note." },
      { id: "checkin-2", text: "Saved on this device only. After four entries it shows a trend." },
    ],
    boxes: [{ x: 1228, y: 646, w: 344, h: 146, from: 1 }],
    origin: "60% 40%",
  },
  {
    kind: "shot",
    src: "shots/checkin-history.png",
    caps: [
      { id: "history-1", text: "Six entries typed in for this demo, newest first." },
      { id: "history-2", text: "Delete one, or everything." },
    ],
    boxes: [{ x: 1254, y: 448, w: 292, h: 36, from: 1 }],
    origin: "50% 40%",
  },
  {
    kind: "shot",
    src: "shots/home-es.png",
    caps: [{ id: "es-1", text: "Seven languages, switchable from the header." }],
    origin: "50% 30%",
    capBottom: 16,
  },
  {
    kind: "shot",
    src: "shots/home-ar.png",
    caps: [{ id: "ar-1", text: "Arabic flips the layout right to left. The translations haven't had a native-speaker review yet." }],
    origin: "50% 30%",
    capBottom: 16,
  },
  {
    kind: "lines",
    heading: "What it can't do",
    bullets: true,
    lines: [
      { id: "limits-1", text: "OpenStreetMap coverage is uneven. No results doesn't mean nothing is nearby." },
      { id: "limits-2", text: "Results are ordered by a simple score, not by quality of care." },
      { id: "limits-3", text: "The crisis lines are for the United States only." },
      { id: "limits-4", text: "It isn't a diagnosis, a screening, or a replacement for a professional." },
    ],
  },
  { kind: "outro", id: "outro" },
];

const SCENES = RAW.map(compile);

export const TOTAL_FRAMES = SCENES.reduce((sum, s) => sum + s.dur, 0);

// Absolute frame windows of every spoken clip, used to start the clips and to duck the music under them.
const CLIPS: { id: string; from: number; to: number }[] = [];
const SCENE_STARTS: number[] = [];
{
  let at = 0;
  for (const s of SCENES) {
    SCENE_STARTS.push(at);
    for (const sl of s.slots) CLIPS.push({ id: sl.id, from: at + sec(sl.start), to: at + sec(sl.end) });
    at += s.dur;
  }
}

const PAD_SECONDS = 32; // the pad.wav chord cycle (4 chords x 8 s); the file is longer than the video

// Music: fades in, sits low, dips a little more while someone is speaking, fades out at the end.
function musicVolume(f: number) {
  let speech = 0;
  for (const c of CLIPS) speech = Math.max(speech, interpolate(f, [c.from - 12, c.from, c.to, c.to + 20], [0, 1, 1, 0], clamp));
  const base = interpolate(speech, [0, 1], [0.24, 0.12]);
  return base * interpolate(f, [0, sec(3), TOTAL_FRAMES - sec(4), TOTAL_FRAMES], [0, 1, 1, 0], clamp);
}

function useSceneFade(duration: number, edge = 8) {
  const f = useCurrentFrame();
  return interpolate(f, [0, edge, duration - edge, duration], [0, 1, 1, 0], clamp);
}

function Caption({ caps, bottom = 64 }: { caps: Cap[]; bottom?: number }) {
  const f = useCurrentFrame();
  const c = caps.find((x) => f >= sec(x.at) && f < sec(x.until));
  if (!c) return null;
  const start = sec(c.at);
  const end = sec(c.until);
  const o = interpolate(f, [start, start + 8, end - 8, end], [0, 1, 1, 0], clamp);
  const y = interpolate(f, [start, start + 8], [8, 0], clamp);
  return (
    <div
      style={{
        position: "absolute",
        left: 72,
        bottom,
        maxWidth: 1240,
        padding: "18px 28px",
        background: "rgba(24,22,20,0.9)",
        color: "#fff",
        fontFamily: FONT,
        fontSize: 34,
        lineHeight: 1.35,
        fontWeight: 500,
        borderRadius: 10,
        opacity: o,
        transform: `translateY(${y}px)`,
      }}
    >
      {c.text}
    </div>
  );
}

function Highlights({ boxes }: { boxes: Box[] }) {
  const f = useCurrentFrame();
  return (
    <>
      {boxes.map((b, i) => {
        const start = sec(b.at);
        const end = sec(b.until);
        const o = interpolate(f, [start, start + 8, end - 8, end], [0, 1, 1, 0], clamp);
        if (o <= 0) return null;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: b.x * K - PAD,
              top: b.y * K - PAD,
              width: b.w * K + PAD * 2,
              height: b.h * K + PAD * 2,
              border: "4px solid #d6336c",
              borderRadius: 10,
              boxSizing: "border-box",
              opacity: o,
            }}
          />
        );
      })}
    </>
  );
}

function ShotScene({ s }: { s: Extract<Scene, { kind: "shot" }> }) {
  const f = useCurrentFrame();
  const fade = useSceneFade(s.dur);
  const scale = interpolate(f, [0, s.dur], [1, 1.035], clamp);
  return (
    <AbsoluteFill style={{ background: PAPER, opacity: fade }}>
      <AbsoluteFill style={{ transform: `scale(${scale})`, transformOrigin: s.origin ?? "50% 40%" }}>
        <Img src={staticFile(s.src)} style={{ width: 1920, height: 1080 }} />
        <Highlights boxes={s.boxes} />
      </AbsoluteFill>
      <Caption caps={s.caps} bottom={s.capBottom} />
    </AbsoluteFill>
  );
}

function TitleScene({ dur }: { dur: number }) {
  const fade = useSceneFade(dur);
  return (
    <AbsoluteFill style={{ background: PAPER, opacity: fade, fontFamily: FONT, color: INK, justifyContent: "center", padding: "0 160px" }}>
      <div style={{ fontSize: 30, letterSpacing: 2, textTransform: "uppercase", color: MUTED, marginBottom: 36 }}>
        Cosmo Hacks 2026 · Middle and High School division
      </div>
      <div style={{ fontSize: 150, fontWeight: 700, letterSpacing: -3, lineHeight: 1 }}>MindEase</div>
      <div style={{ width: 120, height: 6, background: INK, margin: "40px 0" }} />
      <div style={{ fontSize: 48, lineHeight: 1.3, maxWidth: 1200 }}>
        A resource finder for young people who need mental health support.
      </div>
    </AbsoluteFill>
  );
}

function LinesScene({ s }: { s: Extract<Scene, { kind: "lines" }> }) {
  const f = useCurrentFrame();
  const fade = useSceneFade(s.dur);
  return (
    <AbsoluteFill style={{ background: PAPER, opacity: fade, fontFamily: FONT, color: INK, justifyContent: "center", padding: "0 160px" }}>
      {s.heading && (
        <div style={{ fontSize: 30, letterSpacing: 2, textTransform: "uppercase", color: MUTED, marginBottom: 48 }}>{s.heading}</div>
      )}
      {s.lines.map((l, i) => {
        const start = sec(l.at);
        const o = interpolate(f, [start, start + 14], [0, 1], clamp);
        const y = interpolate(f, [start, start + 14], [12, 0], clamp);
        return (
          <div
            key={i}
            style={{
              fontSize: s.bullets ? 46 : 54,
              lineHeight: 1.3,
              fontWeight: l.strong ? 700 : 400,
              maxWidth: 1500,
              marginBottom: s.bullets ? 34 : 40,
              opacity: o,
              transform: `translateY(${y}px)`,
              display: "flex",
              gap: 28,
            }}
          >
            {s.bullets && <span style={{ color: MUTED }}>–</span>}
            <span>{l.text}</span>
          </div>
        );
      })}
    </AbsoluteFill>
  );
}

function OutroScene({ dur }: { dur: number }) {
  const fade = useSceneFade(dur);
  return (
    <AbsoluteFill style={{ background: PAPER, opacity: fade, fontFamily: FONT, color: INK, justifyContent: "center", padding: "0 160px" }}>
      <div style={{ fontSize: 110, fontWeight: 700, letterSpacing: -2, lineHeight: 1 }}>MindEase</div>
      <div style={{ width: 120, height: 6, background: INK, margin: "36px 0" }} />
      <div style={{ fontSize: 42, lineHeight: 1.5 }}>Built for Cosmo Hacks 2026</div>
      <div style={{ fontSize: 42, lineHeight: 1.5 }}>Next.js · TypeScript · OpenStreetMap</div>
      <div style={{ fontSize: 42, lineHeight: 1.5 }}>Written with Claude Code, an AI coding assistant.</div>
      <div style={{ fontSize: 30, lineHeight: 1.5, color: MUTED, marginTop: 40 }}>Map data © OpenStreetMap contributors</div>
    </AbsoluteFill>
  );
}

export function DemoVideo() {
  const padSegments = Math.ceil(TOTAL_FRAMES / sec(PAD_SECONDS));
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      {SCENES.map((s, i) => (
        <Sequence key={i} from={SCENE_STARTS[i]} durationInFrames={s.dur}>
          {s.kind === "title" && <TitleScene dur={s.dur} />}
          {s.kind === "lines" && <LinesScene s={s} />}
          {s.kind === "shot" && <ShotScene s={s} />}
          {s.kind === "outro" && <OutroScene dur={s.dur} />}
        </Sequence>
      ))}

      {/* narration: one clip per caption */}
      {CLIPS.map((c) => (
        <Sequence key={c.id} from={c.from} durationInFrames={c.to - c.from + sec(0.5)}>
          <Audio src={staticFile(`audio/${c.id}.mp3`)} volume={1.25} />
        </Sequence>
      ))}

      {/* music bed: the pad's 32 s chord cycle, repeated back to back so each repeat starts on the first chord */}
      {Array.from({ length: padSegments }, (_, k) => (
        <Sequence key={k} from={k * sec(PAD_SECONDS)} durationInFrames={sec(PAD_SECONDS)}>
          <Audio src={staticFile("audio/pad.wav")} volume={(f) => musicVolume(f + k * sec(PAD_SECONDS))} />
        </Sequence>
      ))}

      {/* a bell as the title appears and again as the outro does */}
      <Sequence from={sec(0.05)} durationInFrames={sec(2.4)}>
        <Audio src={staticFile("audio/chime.wav")} volume={0.25} />
      </Sequence>
      <Sequence from={SCENE_STARTS[SCENES.length - 1]} durationInFrames={sec(2.4)}>
        <Audio src={staticFile("audio/chime.wav")} volume={0.25} />
      </Sequence>
    </AbsoluteFill>
  );
}

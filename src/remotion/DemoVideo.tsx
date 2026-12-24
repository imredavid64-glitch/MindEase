import React from "react";
import { AbsoluteFill, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";

// Demo walkthrough built from real screenshots of the running app (see tasks/screenshot-pages.mjs).
// Everything is inline-styled: the Remotion bundler does not run Tailwind, so utility classes would render as nothing.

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

type Cap = { at: number; until: number; text: string };
type Box = { x: number; y: number; w: number; h: number; at: number; until: number };

type Scene =
  | { kind: "title"; dur: number }
  | { kind: "lines"; dur: number; heading?: string; lines: { at: number; text: string; strong?: boolean }[]; bullets?: boolean }
  | { kind: "shot"; dur: number; src: string; caps: Cap[]; boxes?: Box[]; origin?: string; capBottom?: number }
  | { kind: "outro"; dur: number };

const SCENES: Scene[] = [
  { kind: "title", dur: sec(7) },
  {
    kind: "lines",
    dur: sec(12),
    lines: [
      { at: 0.8, text: "Looking for mental health support near you is harder than it should be." },
      { at: 3.6, text: "Hotlines, private practices and long-term programs end up in one list." },
      { at: 6.6, text: "It's often unclear who takes your insurance, or who speaks your language." },
      { at: 9.4, text: "MindEase tries to be straight about what it knows, and what it doesn't.", strong: true },
    ],
  },
  {
    kind: "shot",
    dur: sec(16),
    src: "shots/home.png",
    caps: [
      { at: 0.6, until: 5.6, text: "Every page starts with the crisis banner." },
      { at: 6, until: 11.5, text: "Call or text 988, or text HOME to 741741. No filter hides these." },
      { at: 12, until: 15.6, text: "They're US numbers, and the banner says so." },
    ],
    boxes: [{ x: 150, y: 8, w: 1290, h: 82, at: 1, until: 15.5 }],
    origin: "30% 10%",
  },
  {
    kind: "shot",
    dur: sec(9),
    src: "shots/home-filled.png",
    caps: [
      { at: 0.5, until: 4, text: "Type a city or postal code, and pick a distance." },
      { at: 4.4, until: 8.6, text: "No account. Your location passes through our server and isn't stored." },
    ],
    boxes: [{ x: 866, y: 903, w: 584, h: 62, at: 4.6, until: 8.6 }],
    origin: "50% 70%",
  },
  {
    kind: "shot",
    dur: sec(7),
    src: "shots/search-top.png",
    caps: [{ at: 0.5, until: 6.6, text: "A real search for Austin, Texas, within 25 km: 15 results from OpenStreetMap." }],
    boxes: [{ x: 153, y: 308, w: 124, h: 42, at: 1.2, until: 6.6 }],
    origin: "20% 30%",
  },
  {
    kind: "shot",
    dur: sec(14),
    src: "shots/search-cards.png",
    caps: [
      { at: 0.5, until: 6, text: "Languages and insurance read “Not stated” when the source doesn't say." },
      { at: 6.5, until: 13.5, text: "Each card links to its OpenStreetMap page, and says when a verification date isn't known." },
    ],
    boxes: [
      { x: 676, y: 394, w: 426, h: 42, at: 1, until: 6 },
      { x: 674, y: 486, w: 344, h: 56, at: 7, until: 13.5 },
    ],
    origin: "60% 30%",
  },
  {
    kind: "shot",
    dur: sec(12),
    src: "shots/search-cards-2.png",
    caps: [
      { at: 0.5, until: 6, text: "Hours and phone numbers show up when the source lists them." },
      { at: 6.5, until: 11.5, text: "Filters keep places that don't say, rather than dropping them." },
    ],
    boxes: [
      { x: 1046, y: 374, w: 224, h: 40, at: 1, until: 6 },
      { x: 178, y: 712, w: 404, h: 306, at: 7, until: 11.5 },
    ],
    origin: "50% 40%",
  },
  {
    kind: "shot",
    dur: sec(10),
    src: "shots/crisis.png",
    caps: [
      { at: 0.5, until: 5, text: "The Crisis Help page lists the lines in full." },
      { at: 5.4, until: 9.6, text: "Tags show who each one serves: veterans, Spanish speakers, Deaf callers." },
    ],
    boxes: [{ x: 464, y: 698, w: 424, h: 44, at: 5.6, until: 9.6 }],
    origin: "40% 50%",
  },
  {
    kind: "shot",
    dur: sec(10),
    src: "shots/checkin.png",
    caps: [
      { at: 0.5, until: 4.5, text: "A 1 to 10 slider and an optional note." },
      { at: 5, until: 9.5, text: "Saved on this device only. After four entries it shows a trend." },
    ],
    boxes: [{ x: 1228, y: 646, w: 344, h: 146, at: 5.4, until: 9.5 }],
    origin: "60% 40%",
  },
  {
    kind: "shot",
    dur: sec(8),
    src: "shots/checkin-history.png",
    caps: [
      { at: 0.5, until: 4.5, text: "Six entries typed in for this demo, newest first." },
      { at: 4.8, until: 7.6, text: "Delete one, or everything." },
    ],
    boxes: [{ x: 1254, y: 448, w: 292, h: 36, at: 5, until: 7.6 }],
    origin: "50% 40%",
  },
  {
    kind: "shot",
    dur: sec(7),
    src: "shots/home-es.png",
    caps: [{ at: 0.5, until: 6.5, text: "Seven languages, switchable from the header." }],
    origin: "50% 30%",
    capBottom: 16,
  },
  {
    kind: "shot",
    dur: sec(8),
    src: "shots/home-ar.png",
    caps: [{ at: 0.4, until: 7.4, text: "Arabic flips the layout right to left. The translations haven't had a native-speaker review yet." }],
    origin: "50% 30%",
    capBottom: 16,
  },
  {
    kind: "lines",
    dur: sec(16),
    heading: "What it can't do",
    bullets: true,
    lines: [
      { at: 1, text: "OpenStreetMap coverage is uneven. No results doesn't mean nothing is nearby." },
      { at: 4.2, text: "Results are ordered by a simple score, not by quality of care." },
      { at: 7.4, text: "The crisis lines are for the United States only." },
      { at: 10.6, text: "It isn't a diagnosis, a screening, or a replacement for a professional." },
    ],
  },
  { kind: "outro", dur: sec(9) },
];

export const TOTAL_FRAMES = SCENES.reduce((sum, s) => sum + s.dur, 0);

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
        <Highlights boxes={s.boxes ?? []} />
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
  let from = 0;
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      {SCENES.map((s, i) => {
        const start = from;
        from += s.dur;
        return (
          <Sequence key={i} from={start} durationInFrames={s.dur}>
            {s.kind === "title" && <TitleScene dur={s.dur} />}
            {s.kind === "lines" && <LinesScene s={s} />}
            {s.kind === "shot" && <ShotScene s={s} />}
            {s.kind === "outro" && <OutroScene dur={s.dur} />}
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
}

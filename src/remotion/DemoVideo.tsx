import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";

export function DemoVideo() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Scene transitions based on frame ranges (30 fps)
  // 0-90: Intro (0-3s)
  // 90-210: Crisis Banner (3-7s)
  // 210-390: Location Search (7-13s)
  // 390-570: Search Results (13-19s)
  // 570-750: Check-in (19-25s)
  // 750-900: Outro (25-30s)

  const scene1Opacity = interpolate(frame, [0, 20, 70, 90], [0, 1, 1, 0]);
  const scene2Opacity = interpolate(frame, [90, 110, 190, 210], [0, 1, 1, 0]);
  const scene3Opacity = interpolate(frame, [210, 230, 370, 390], [0, 1, 1, 0]);
  const scene4Opacity = interpolate(frame, [390, 410, 550, 570], [0, 1, 1, 0]);
  const scene5Opacity = interpolate(frame, [570, 590, 730, 750], [0, 1, 1, 0]);
  const scene6Opacity = interpolate(frame, [750, 770, 880, 900], [0, 1, 1, 0]);

  return (
    <AbsoluteFill className="bg-slate-950 text-white font-sans overflow-hidden">
      {/* Background subtle glow */}
      <div className="absolute inset-0 bg-gradient-to-br from-violet-950/20 via-slate-950 to-emerald-950/20 pointer-events-none" />

      {/* Scene 1: Intro */}
      {frame < 90 && (
        <div style={{ opacity: scene1Opacity }} className="absolute inset-0 flex flex-col items-center justify-center text-center p-12">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-violet-600/20 border border-violet-500/30 text-violet-400 mb-6 shadow-2xl">
            <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <h1 className="text-7xl font-black tracking-tight text-white mb-4">MindEase</h1>
          <p className="text-3xl text-violet-300 font-medium max-w-2xl leading-relaxed">
            Youth mental health resource navigator
          </p>
          <p className="mt-8 text-sm text-gray-400 uppercase tracking-widest font-bold">
            Crisis lines first · Local care · Multilingual
          </p>
        </div>
      )}

      {/* Scene 2: Crisis Banner */}
      {frame >= 90 && frame < 210 && (
        <div style={{ opacity: scene2Opacity }} className="absolute inset-0 flex flex-col justify-between p-12">
          <div className="w-full bg-red-950/80 border border-red-800 rounded-2xl p-6 text-red-200 shadow-xl">
            <div className="flex items-center gap-4 text-lg font-bold mb-2">
              <span className="px-3 py-1 bg-red-600 text-white rounded-lg text-xs uppercase tracking-wider">Always Visible</span>
              <span>Crisis Support First</span>
            </div>
            <div className="grid grid-cols-3 gap-4 mt-4 text-center">
              <div className="bg-red-900/50 p-4 rounded-xl">
                <p className="text-xs text-red-300 uppercase">Call or Text</p>
                <p className="text-2xl font-black text-white">988</p>
              </div>
              <div className="bg-red-900/50 p-4 rounded-xl">
                <p className="text-xs text-red-300 uppercase">Text Home</p>
                <p className="text-2xl font-black text-white">741741</p>
              </div>
              <div className="bg-red-900/50 p-4 rounded-xl">
                <p className="text-xs text-red-300 uppercase">Web Chat</p>
                <p className="text-2xl font-black text-white">988lifeline.org</p>
              </div>
            </div>
          </div>
          <div className="text-center pb-8">
            <h2 className="text-4xl font-bold mb-2">Unconditional Safety</h2>
            <p className="text-gray-400 text-lg">Exempt from filters. Present on every single page.</p>
          </div>
          <div />
        </div>
      )}

      {/* Scene 3: Location Search */}
      {frame >= 210 && frame < 390 && (
        <div style={{ opacity: scene3Opacity }} className="absolute inset-0 flex flex-col items-center justify-center p-12">
          <div className="w-full max-w-3xl bg-slate-900 border border-slate-800 rounded-3xl p-10 shadow-2xl">
            <h2 className="text-3xl font-bold mb-6">Find Resources Near You</h2>
            <div className="flex gap-4 mb-6">
              <div className="flex-1 bg-slate-800 border border-slate-700 rounded-2xl p-4 text-xl text-gray-300">
                San Francisco, CA
              </div>
              <div className="w-40 bg-slate-800 border border-slate-700 rounded-2xl p-4 text-xl text-center text-gray-300">
                50 km
              </div>
              <div className="bg-violet-600 px-8 rounded-2xl flex items-center justify-center font-bold text-xl">
                Search
              </div>
            </div>
            <div className="flex justify-between items-center text-sm text-gray-400">
              <span>📍 Use my current location</span>
              <span className="text-emerald-400 font-semibold">Privacy First: Location is never stored</span>
            </div>
          </div>
        </div>
      )}

      {/* Scene 4: Search Results */}
      {frame >= 390 && frame < 570 && (
        <div style={{ opacity: scene4Opacity }} className="absolute inset-0 flex flex-col justify-center p-12 max-w-5xl mx-auto w-full">
          <div className="mb-6 flex justify-between items-center">
            <h2 className="text-3xl font-bold">Local Mental Health Resources</h2>
            <span className="px-3 py-1 bg-violet-950 text-violet-300 border border-violet-800 rounded-full text-xs font-bold">OpenStreetMap Data</span>
          </div>
          <div className="space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex justify-between items-center">
              <div>
                <h3 className="text-xl font-bold text-white mb-1">Bay Area Youth Counseling Center</h3>
                <p className="text-sm text-gray-400">Psychotherapist · 2.4 km away · Accepting new clients</p>
              </div>
              <span className="px-4 py-2 bg-emerald-950 text-emerald-300 border border-emerald-800 rounded-xl text-xs font-bold">Verified OSM</span>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex justify-between items-center">
              <div>
                <h3 className="text-xl font-bold text-white mb-1">Community Mental Health Services</h3>
                <p className="text-sm text-gray-400">Psychiatry · 5.1 km away · Sliding scale</p>
              </div>
              <span className="px-4 py-2 bg-emerald-950 text-emerald-300 border border-emerald-800 rounded-xl text-xs font-bold">Verified OSM</span>
            </div>
          </div>
        </div>
      )}

      {/* Scene 5: Check-in */}
      {frame >= 570 && frame < 750 && (
        <div style={{ opacity: scene5Opacity }} className="absolute inset-0 flex flex-col items-center justify-center p-12">
          <div className="w-full max-w-3xl bg-slate-900 border border-slate-800 rounded-3xl p-10 shadow-2xl">
            <h2 className="text-3xl font-bold mb-2">Daily Mood Check-in</h2>
            <p className="text-gray-400 mb-8">Track your well-being privately on your device.</p>
            <div className="mb-8">
              <div className="flex justify-between text-lg font-bold mb-2">
                <span>Rating: 8 / 10</span>
                <span className="text-emerald-400">Improving Trend (14 days)</span>
              </div>
              <div className="w-full h-4 bg-slate-800 rounded-full overflow-hidden">
                <div className="w-4/5 h-full bg-emerald-500 rounded-full" />
              </div>
            </div>
            <p className="text-xs text-gray-500 text-center">Stored exclusively in your browser localStorage. Clear anytime.</p>
          </div>
        </div>
      )}

      {/* Scene 6: Outro */}
      {frame >= 750 && (
        <div style={{ opacity: scene6Opacity }} className="absolute inset-0 flex flex-col items-center justify-center text-center p-12">
          <h2 className="text-6xl font-black text-white mb-6">MindEase</h2>
          <p className="text-2xl text-gray-300 max-w-xl mb-8 leading-relaxed">
            Open data. Zero tracking. Crisis support first.
          </p>
          <div className="flex gap-4 text-sm text-violet-400 font-bold uppercase tracking-widest">
            <span>Next.js 16</span>
            <span>·</span>
            <span>TypeScript</span>
            <span>·</span>
            <span>Tailwind v4</span>
            <span>·</span>
            <span>OpenStreetMap</span>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
}

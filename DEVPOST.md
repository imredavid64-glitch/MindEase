# MindEase — Youth Mental Health Resource Navigator

## Inspiration
Students and parents cannot reliably find local mental health resources filtered by their actual needs. In a crisis, search results often mix long-term counselors, private practices, and national hotlines without indicating what is available right now, what accepts their insurance, or what speaks their language. The friction of searching and being turned away during a crisis costs critical time. We built **MindEase** to put crisis support first, make local search honest and multilingual, and protect user privacy entirely.

---

## What It Does
- **Crisis Support First**: Unconditional, prominent crisis banners (988 call/text, 741741 text, web chat) present on every single page. Crisis lines are exempt from filters and search queries.
- **Local Resource Navigator**: Real provider data via OpenStreetMap with location search, distance filtering, and transparent "honest-unknowns" handling (incomplete data is marked "not stated" rather than hidden or guessed).
- **Multilingual Support**: Fully localized in 7 languages (English, Spanish, Chinese, Vietnamese, Arabic, Hindi, Bengali) with proper directionality and UI strings.
- **Daily Mood Check-in & Trends**: Private 1-10 rating tracker stored strictly in device `localStorage`, computing 14-day trends and averages without sending data to any server.
- **Privacy-First Architecture**: No user accounts, no tracking, no search history storage. Geocoding and search POST requests use `Cache-Control: no-store`.

---

## How We Built It
- **Frontend & Routing**: Next.js 16.5.3 App Router, React 19, TypeScript, Tailwind CSS v4.
- **Core Logic & Testing**: Pure tested TypeScript core in `src/lib/mental-health/` with Vitest (85 comprehensive unit tests covering filters, scoring, geocoding, check-in math, and i18n invariants).
- **Data Sources**: OpenStreetMap Overpass API for clinical and counseling locations; Nominatim for private geocoding; verified national crisis lines.
- **Demo Video**: Programmatically generated using Remotion v4 to showcase the actual user interface and workflow honestly.

---

## Challenges We Ran Into
- **Sparse OpenStreetMap Data**: Public healthcare tags are often incomplete (missing insurance, pricing, or age restrictions). Rather than inventing fake mock data, we adopted an **honest-unknowns design**: missing facts are scored neutrally (0.5), never hidden by filters, and explicitly labeled as "not stated / call to confirm."
- **Crisis Safety Guarantees**: Ensuring that crisis lines are never accidentally filtered out, hidden, or delayed by network requests. The crisis banner and crisis page operate independently of location filters.
- **Privacy Enforcement**: Ensuring zero server-side state for user mood entries or search locations (using `sessionStorage` for transient location state and `localStorage` exclusively for saved bookmarks and check-ins).

---

## Accomplishments We're Proud Of
- **Zero Fabricated Data**: Adhered strictly to sourced, real-world data and honest unknown handling.
- **Robust Test Coverage**: 85 unit tests passing across all core modules and i18n invariants (checking that phone numbers are never translated and all UI keys exist).
- **Production-Ready Build**: Clean TypeScript compilation (`tsc --noEmit`), passing Next.js production build, and zero vulnerabilities.

---

## What We Learned
Designing software for mental health requires rigorous safety standards—such as unconditional crisis access, zero user tracking, and transparent communication about data limitations. Public datasets like OpenStreetMap are invaluable but incomplete; building tools that embrace these gaps rather than hiding them builds real trust with users.

---

🤖 Generated with [Claude Code](https://claude.com/claude-code)

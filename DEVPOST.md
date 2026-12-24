<!--
Paste-ready Devpost text. Before submitting:
  - confirm the division below (assumed from our other entry, Heat Bell)
  - add the team names, the repo link, the live link and the video link
  - the video in output/ is silent; the rules want the division SPOKEN first, so record a voice-over
-->

# MindEase

A resource finder for young people looking for mental health support. Crisis lines come first, local help comes second, and the app says so plainly when it doesn't know something.

**Division:** Middle and High School

## Inspiration

If you search for mental health help, you get one long list: hotlines, private practices and long programs all mixed together. It's often hard to tell who takes your insurance, who speaks your language, or whether a listing is current. We wanted a tool that puts crisis support on screen first, and then shows local options without pretending to know more than its sources do.

## What it does

- **Crisis lines on every page.** A banner offers call or text 988, text HOME to 741741, and chat at 988lifeline.org. Searches and filters never hide it. The numbers are US-only, and the banner says that and points elsewhere to findahelpline.com. A separate Crisis Help page lists the lines in full.
- **Local search from real data.** Type a city or postal code (or use your device's location), pick a distance, and get counselors, therapists, psychologists, psychiatrists and mental health clinics from OpenStreetMap.
- **"Not stated" instead of guesses.** OpenStreetMap often has no hours, languages or insurance for a place. When it doesn't, the card says "Not stated" and suggests calling to confirm. Filters keep places that don't say; they aren't dropped.
- **Mood check-in.** A 1 to 10 slider and an optional note, saved only in your browser. Once there are at least four entries, it shows a simple trend (improving, stable or declining) by comparing the newer half of your last 14 entries with the older half. You can delete one entry or all of them.
- **Seven languages.** English, Spanish, Chinese, Vietnamese, Arabic, Hindi and Bengali, with right-to-left layout for Arabic. Phone numbers are never translated.
- **No accounts.** Saved places and check-ins live in `localStorage`. Your search location is kept in `sessionStorage` for the tab and is cleared when the tab closes.

## How we built it

- **App:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4.
- **Core logic:** a pure, tested TypeScript core in `src/lib/mental-health/` (filters, scoring, recommendations, crisis lists, check-in math, place-search parsing, translations). All network calls live in three route handlers: `/api/search`, `/api/geocode` and `/api/crisis`.
- **Data:** the OpenStreetMap Overpass API for places (two public servers, tried in order) and Nominatim for turning a place name into coordinates. Both requests go through our server, so those OpenStreetMap services see the query. The app itself has no database and stores nothing about searches.
- **Tests:** 85 Vitest tests over the core, including checks that every UI string exists in all seven languages and that phone numbers survive translation untouched.
- **Demo video:** captured from the running app with Playwright (it types into the real UI), then captioned and assembled with Remotion.

## Challenges we ran into

- **Thin data.** Our first version used made-up sample listings. We threw them out and switched to OpenStreetMap, which is real but patchy. That is why unknown values are `null` in the data model, score a neutral 0.5, and display as "Not stated".
- **Never hiding the crisis lines.** They are a hard-coded list rather than a lookup, so a failed request or a strict filter can't remove them.
- **Scoring honestly.** Results are ordered by a simple weighted score (distance, language match, and so on). No agency publishes those weights, so the code says in comments that they are our design choices, not sourced figures.
- **Catching our own mistakes.** While making the demo video from real screenshots we found two bugs on the Crisis Help page (a stray "Saved on this device only" label under the text line, and a sentence that was being cut off in some languages), plus one sentence that promised "support groups" which the search doesn't cover. All three are fixed.

## What we're proud of

- The app only shows facts its sources provide, and says so when they don't.
- 85 passing tests, a clean `tsc --noEmit`, a passing `next build`, and no known npm vulnerabilities at the time of writing (`npm audit` reports 0).
- Privacy that is simple to explain: no accounts, no tracking, and no server-side record of check-ins.

## Limitations

We would rather list these than have you find them:

- OpenStreetMap coverage is uneven. "No results" does not mean nothing is nearby.
- The Resource Type filter lists peer support groups, school counselors and telehealth, but our OpenStreetMap query only returns counselors, clinics and hospitals. Ticking only those other types shows no results.
- Result order comes from weights we chose. It is not a measure of the quality of care.
- The crisis lines are US-only. We checked them against 988lifeline.org and crisistextline.org on 2026-12-24 and the date is shown on the Crisis Help page.
- The crisis-wording check (used on the text of a search) is a short English keyword list. It can only raise the emphasis on crisis help, and it will miss people, which is why the lines are on every page regardless.
- The translations were machine-written and have not been reviewed by native speakers.
- Not a diagnosis or a screening tool. We deliberately left out questionnaires such as PHQ-2 and GAD-2.
- The trend is a plain average comparison with a half-point "about the same" band. That is a display convention, not a clinical threshold.

## What we learned

Honest software for a sensitive topic is mostly about what you leave out: no invented listings, no guessed hours, no confident ranking of care quality. The "Not stated" label ended up being the most important feature.

## Built with

Next.js, React, TypeScript, Tailwind CSS, Vitest, OpenStreetMap (Overpass API and Nominatim), Playwright, Remotion

## How we used AI

MindEase was written with Claude Code, an AI coding assistant. We directed the design and reviewed what it produced, and the choices described above (honest unknowns, crisis lines on every page, privacy defaults) were requirements we set. The translations are AI-written too, which is why we flag them as unreviewed.

Map data © OpenStreetMap contributors (ODbL).

# MindEase — Youth Mental Health Resource Navigator

## 1. Problem Statement

Students and parents cannot reliably find local mental health resources filtered by their actual needs. Search results mix crisis lines, long-term counselors, school-based services, and private practices without distinguishing what is available *right now*, what accepts their insurance, what serves their child's age, or what speaks their language. In a crisis, the friction of searching, calling, and being turned away costs critical time.

**Evidence (to be sourced via LangSearch):**
- SAMHSA treatment locator returns thousands of facilities but no age/language/insurance filters usable by families
- 988 Lifeline and Crisis Text Line are national; local mobile crisis teams vary by county/state with no unified directory
- Psychology Today therapist directory requires paid API; no open equivalent with insurance + sliding-scale + language filters
- OpenStreetMap has `amenity=clinic` + `healthcare:speciality=mental_health` but no structured insurance/cost/language data
- School districts publish resource lists as PDFs, not queryable APIs

## 2. Target Users

| User | Primary Need | Constraints |
|------|--------------|-------------|
| **Student (13-18)** | Anonymous, immediate help; stigma-free | No account creation; phone may be monitored |
| **Parent/Guardian** | Trusted provider for child; insurance + cost clarity | May not speak English; limited tech literacy |
| **School Counselor/Social Worker** | Referral list for students; printable handouts | Needs bulk export; district-approved resources only |
| **Crisis Responder (988/CTL volunteer)** | Local warm handoff options | Needs real-time availability; mobile-friendly |

## 3. Data Sources

| Source | What It Provides | Access Method | License/Terms | Gaps |
|--------|------------------|---------------|---------------|------|
| **SAMHSA Treatment Locator** | 16,000+ facilities; type, address, phone, payment, languages, age groups | CSV download + API (requires key) | Public domain | No real-time availability; no telehealth flag; updates monthly |
| **988 Suicide & Crisis Lifeline** | National number (988), chat, text; Spanish line | Static + georouting | Public | No local mobile crisis team data |
| **Crisis Text Line** | Text HOME to 741741; Spanish: AYUDA to 741741 | Static | Public | No local resource integration |
| **Psychology Today API** | Therapist profiles: specialties, insurance, sliding scale, languages, telehealth | Paid API (partner program) | Commercial | Cost-prohibitive for hackathon; use as stretch |
| **OpenStreetMap (Overpass)** | Clinics, counseling centers, hospitals with `healthcare:speciality=mental_health` | Overpass API / Overpass Turbo | ODbL | No insurance, cost, language, wait time, age range |
| **State/County Health Dept APIs** | Local mobile crisis teams, community mental health centers, school-based services | Varies by jurisdiction (some ArcGIS, some CSV) | Public | Fragmented; ~3,000 counties |
| **FindTreatment.gov (SAMHSA)** | Same as treatment locator, newer UI | API + embed | Public | Same gaps as SAMHSA |

**Strategy for hackathon:** Seed a curated dataset (JSON fixtures) from SAMHSA CSV + OSM + manual entries for 3-5 metro areas (e.g., Los Angeles, Houston, Miami, Chicago, New York). Build the data model to accept all sources; real-time ingestion is stretch.

## 4. Core Features

### 4.1 Search & Filter (Feature 1)
- **Input**: Location (geocode via Open-Meteo / Nominatim), or "use my location"
- **Filters**:
  - Age range: child (0-12), teen (13-17), young adult (18-25), adult (26+)
  - Language: EN, ES, ZH, VI, AR, HI, BN (top 7 student languages in US)
  - Insurance: Medicaid, Medicare, private (major carriers), uninsured/sliding scale, free
  - Specialty: anxiety, depression, trauma/PTSD, eating disorders, substance use, LGBTQ+, neurodivergent, crisis
  - Cost: free, sliding scale, $0-50, $50-100, $100+, accepts insurance
  - Telehealth: yes/no
  - Service type: crisis line, outpatient therapy, psychiatry, peer support, school-based, residential
- **Output**: Ranked list + map markers; sorting by distance, wait time, cost, relevance

### 4.2 Crisis Mode (Feature 2)
- **One-tap buttons**: Call 988, Text HOME to 741741, Call 988 then press 1 (Veterans), Call 988 then press 2 (Spanish)
- **Local mobile crisis**: GeoIP → county → show local mobile crisis team if exists (from seeded data)
- **Safety banner**: Persistent at top of every page; dismissible but returns on reload
- **No logs**: Crisis interactions never stored; localStorage only for user's own mood check-ins

### 4.3 Resource Cards (Feature 3)
Each card displays:
- Name, type (icon: crisis/therapy/psychiatry/peer/school)
- Address + "Get directions" (opens OSM/Google Maps)
- Phone (click-to-call), website, hours
- Languages spoken (flags + text)
- Insurance accepted (badges: Medicaid, Medicare, Blue Cross, Aetna, Cigna, United, sliding scale, free)
- Cost tier / sliding scale details
- Telehealth: yes/no + platform if known
- Current wait time (if available) or "typically 1-2 weeks"
- Age range served
- Specialties (tags)
- "Verified" badge + last updated date
- Save to "my resources" (localStorage)

### 4.4 Interactive Map (Feature 4)
- Leaflet + OpenStreetMap tiles (shared with Heat Bell `Map.tsx`)
- Clustered markers (Leaflet.markercluster)
- Sidebar filters (mirrors search filters)
- Click marker → resource card slides up (bottom sheet on mobile)
- Color coding by type: red=crisis, blue=therapy, green=psychiatry, purple=peer, orange=school
- Offline: cached tiles + GeoJSON of resources

### 4.5 Anonymous Mood Check-In (Feature 5)
- 5-question PHQ-2 + GAD-2 + "right now" slider (1-10)
- localStorage only; keyed by date
- Trends chart (last 30 days) — Chart.js or Recharts
- Export as PDF for clinician
- **No backend, no account, no analytics**

### 4.6 Multi-Language (Feature 6)
- Languages: EN, ES, ZH (简体), VI, AR, HI, BN
- i18next (shared with Heat Bell `src/lib/i18n/`)
- Template strings for all UI; LLM translation for resource descriptions (with glossary lock)
- RTL support for AR
- Language selector in header + persisted in localStorage

### 4.7 Printable Crisis Card (Feature 7)
- Wallet-sized (3.5" x 2") PDF
- Front: 988, Crisis Text Line, local mobile crisis, "I need help" in 7 languages
- Back: User's saved resources (up to 3), personal coping reminders (user-entered)
- Generated client-side via `pdf-lib` or `jspdf`; no server

### 4.8 Offline-First (Feature 8)
- Service Worker (Workbox via `next-pwa`) caches:
  - App shell (HTML, JS, CSS)
  - Resource dataset (GeoJSON, ~500 KB for metro area)
  - Map tiles (OSM, limited zoom levels)
  - Translations
- `navigator.onLine` detection → banner "You're offline; showing cached resources"
- Background sync when online to refresh resource cache

## 5. Architecture

```
Next.js 15 (App Router) + TypeScript
├── /                      Landing + search (pre-seeded metros)
├── /search                Results list + map (shared Map component)
├── /resource/[id]         Resource detail card
├── /crisis                Crisis mode page (no nav, minimal UI)
├── /checkin               Mood logger + trends
├── /card                  Printable crisis card generator
├── /api/geocode           Proxy to Nominatim / Open-Meteo geocode
├── /api/resources         Query seeded dataset (filters, pagination)
├── /api/resources/[id]    Single resource detail
├── /api/crisis/local      Local mobile crisis team by lat/lon
├── /api/translate         LLM translation (optional, templates fallback)
│
├── src/lib/mental-health/          PURE functions, 100% unit tested, no network
│   ├── types.ts                    Resource, Filter, SearchResult, CheckIn types
│   ├── filters.ts                  Filter application + ranking (deterministic)
│   ├── recommend.ts                Resource ranking by relevance to user profile
│   ├── crisis.ts                   Crisis resource selection + local team lookup
│   ├── checkin.ts                  PHQ-2/GAD-2 scoring, trend computation
│   ├── pdf.ts                      Crisis card PDF generation (client-side)
│   └── offline.ts                  Cache keys, sync logic, storage quotas
│
├── src/lib/data/                   Data ingestion (build-time only)
│   ├── samhsa.ts                   CSV → JSON transform + validation
│   ├── osm.ts                      Overpass query + transform
│   ├── seed.ts                     Merge + dedupe → fixtures/resources-[metro].json
│   └── validate.ts                 Schema validation (Zod)
│
├── src/lib/i18n/                   Shared with Heat Bell
│   ├── resources/                  JSON per locale
│   ├── translate.ts                LLM translate with glossary
│   └── detect.ts                   Browser language + localStorage override
│
├── src/components/                 Shared with Heat Bell where possible
│   ├── Map.tsx                     Leaflet wrapper (reused)
│   ├── ResourceCard.tsx            New
│   ├── FilterSidebar.tsx           New
│   ├── CrisisBanner.tsx            New
│   ├── CheckInForm.tsx             New
│   ├── CrisisCardPDF.tsx           New
│   ├── LanguageSelector.tsx        Reused
│   └── ThemeToggle.tsx             Reused
│
├── public/sw.js                    Service Worker (Workbox)
├── tests/                          Vitest: filters, recommend, crisis, checkin, pdf, i18n
└── scripts/                        Build-time data seeding
```

**Principles:**
- Network only at API edges; core logic is pure TypeScript
- Every filter result carries `why` (which filters matched, score breakdown)
- Fixtures committed so demo/tests work offline
- Graceful degradation: no LLM key → template strings; no network → cached data

## 6. Data Models

```typescript
// src/lib/mental-health/types.ts

type Language = 'en' | 'es' | 'zh' | 'vi' | 'ar' | 'hi' | 'bn';

interface Resource {
  id: string;                    // stable: source:sourceId (e.g., "samhsa:12345")
  source: 'samhsa' | 'osm' | 'manual' | 'healthdept';
  name: string;
  type: 'crisis' | 'therapy' | 'psychiatry' | 'peer' | 'school' | 'hospital';
  address: {
    line1: string;
    city: string;
    state: string;
    zip: string;
    country: 'US';
    lat: number;
    lon: number;
  };
  phone: string;                 // E.164 format
  website?: string;
  hours: WeeklyHours;            // { mon: {open, close}[] | 'closed', ... }
  languages: Language[];         // ISO 639-1
  insurance: InsuranceInfo;      // { medicaid: boolean, medicare: boolean, private: string[], slidingScale: boolean, free: boolean }
  costTier: 'free' | 'sliding' | 'low' | 'medium' | 'high' | 'unknown';
  telehealth: boolean;
  telehealthPlatform?: string;
  waitTimeDays?: number;         // null = unknown
  ageRange: { min: number; max: number };  // inclusive
  specialties: Specialty[];      // enum: anxiety, depression, trauma, eating, substance, lgbtq, neurodivergent, crisis, general
  verified: boolean;             // human-verified in seeded data
  lastUpdated: string;           // ISO 8601
  notes?: string;                // free text for LLM summarization
}

interface Filter {
  location: { lat: number; lon: number; radiusKm: number };
  age?: number;                  // user's age; matches resource.ageRange
  languages?: Language[];
  insurance?: InsuranceFilter;   // 'medicaid' | 'medicare' | 'private' | 'sliding' | 'free' | 'any'
  specialties?: Specialty[];
  costTier?: CostTier[];
  telehealth?: boolean;
  serviceTypes?: Resource['type'][];
  openNow?: boolean;
}

interface SearchResult {
  resource: Resource;
  distanceKm: number;
  score: number;                 // 0-100 relevance score
  matchedFilters: string[];      // which filters this resource satisfies
  why: string;                   // human-readable explanation
}

interface CheckIn {
  date: string;                  // YYYY-MM-DD
  phq2: number;                  // 0-6
  gad2: number;                  // 0-6
  now: number;                   // 1-10 "right now" slider
  notes?: string;                // optional, encrypted in localStorage
}
```

## 7. API Contracts

### `GET /api/geocode?q=<query>`
- **Response**: `{ results: [{ lat, lon, label, country }] }`
- **Cache**: 30 days (static data)
- **Fallback**: Open-Meteo geocoding

### `GET /api/resources?lat=&lon=&radiusKm=&age=&languages=&insurance=&specialties=&costTier=&telehealth=&serviceTypes=&openNow=&page=&pageSize=`
- **Response**: `{ results: SearchResult[], total: number, page: number, pageSize: number }`
- **Cache**: 1 hour (seeded data is static)
- **Filters**: All optional; combine with AND logic

### `GET /api/resources/:id`
- **Response**: `Resource` (full detail)

### `GET /api/crisis/local?lat=&lon=`
- **Response**: `{ crisisLine: '988', textLine: '741741', mobileCrisis?: { name, phone, hours, counties } }`
- **Logic**: Point-in-polygon against county boundaries (GeoJSON in fixture)

### `POST /api/translate`
- **Body**: `{ text: string, targetLang: Language, glossary?: Record<string,string> }`
- **Response**: `{ translated: string }`
- **Fallback**: Template strings (no LLM key required)

## 8. UI Flows

### Flow 1: First Visit → Search
1. Landing page: hero "Find mental health help near you" + location input + "Use my location"
2. Submit → `/search?lat=&lon=&radiusKm=25` with default filters (age=teen, language=browser lang)
3. Results: map left (desktop) / top (mobile), list right / bottom
4. Filter sidebar opens on mobile; applies instantly (client-side on cached data)
5. Click resource → `/resource/[id]` detail page

### Flow 2: Crisis Mode
1. Persistent banner "In crisis? Tap below" on every page
2. Tap → `/crisis` (full-screen, no nav, high contrast)
3. Three big buttons: Call 988, Text 741741, Local Mobile Crisis
4. Local Mobile Crisis shows nearest team (from API) with one-tap call
5. "I'm safe now" → returns to previous page

### Flow 3: Mood Check-In
1. `/checkin` → 5 questions (PHQ-2 + GAD-2 + slider)
2. Submit → saves to localStorage, shows trend chart
3. "Export for clinician" → generates PDF with dates, scores, interpretation
4. "Set reminder" → requests notification permission (Web Push API, optional)

### Flow 4: Printable Crisis Card
1. `/card` → shows preview of wallet card
2. User adds up to 3 saved resources + personal coping notes
3. "Generate PDF" → client-side PDF download
4. "Print" → print dialog for double-sided card

### Flow 5: Offline
1. User opens app offline → SW serves cached shell
2. Banner: "You're offline. Showing cached resources from [date]"
3. Search works on cached GeoJSON (client-side filter)
4. Map shows cached tiles (limited zoom)
5. When online → background sync refreshes cache

## 9. Non-Goals (Explicitly Out of Scope)

- User accounts / authentication / cloud sync
- Real-time availability (therapist schedules, waitlist positions)
- Appointment booking / telehealth integration
- Provider dashboard / claims / billing
- Clinical decision support / diagnosis
- Moderated peer support / chat / forums
- Prescription management
- Insurance eligibility verification
- Native mobile apps (PWA only)
- Data ingestion pipeline for all 3,000+ US counties (seeded metros only)
- HIPAA compliance (no PHI collected; mood data is local only)
- Multi-tenant / white-label
- Admin CMS for resource management

## 10. Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| **Data accuracy**: SAMHSA/OSM data outdated, missing insurance/languages | High | High | Seed only verified metros; show "last updated"; "Verify before visiting" disclaimer; manual override in fixtures |
| **Crisis liability**: User harmed because resource wrong | Low | Critical | Prominent disclaimer; 988/CTL always primary; no medical advice; legal review before launch |
| **LLM translation errors** for crisis text | Medium | High | Glossary-locked templates for crisis strings; LLM only for resource descriptions; show English alongside |
| **Offline map tiles** missing at needed zoom | Medium | Medium | Pre-cache zoom 10-15 for seeded metros; fallback to list view |
| **Performance**: Filtering 10k+ resources client-side | Low | Medium | Index by geo-hash (geohash prefix); Web Worker for filter; paginate API |
| **Scope creep**: Adding auth, booking, chat | High | High | Hard freeze on non-goals; weekly scope review |
| **i18n quality** for HI/BN/AR (RTL) | Medium | Medium | Native speaker review for crisis strings; community PRs for rest |
| **Service Worker** cache corruption | Low | Medium | Versioned cache names; `skipWaiting` + `clients.claim`; clear on schema change |

## 11. Success Criteria (Measurable)

| Metric | Target | Measurement |
|--------|--------|-------------|
| **Search latency** (cached) | < 200ms p95 | Vitest benchmark + Lighthouse |
| **Crisis page load** | < 1s total | Lighthouse (offline simulation) |
| **Offline functionality** | 100% core flows work | Manual test checklist |
| **Translation coverage** | 100% UI strings in 7 langs | i18next key audit |
| **Test coverage** (core lib) | > 90% | `vitest run --coverage` |
| **Bundle size** (gzipped) | < 150 KB JS | `next build` analysis |
| **Accessibility** | WCAG 2.1 AA | axe-core + manual keyboard test |
| **Demo metros** | 5 metros, ~500 resources each | Fixture count |
| **Crisis card PDF** | Generates < 500ms | Performance.now() in test |
| **Mood check-in** | Completes in < 3 taps | UX audit |

## 12. Integration with Heat Bell Repo

| Shared | MindEase Specific |
|--------|-------------------|
| `package.json` (deps: next, react, leaflet, i18next, vitest) | `src/lib/mental-health/` (new) |
| `src/components/Map.tsx` | `src/components/ResourceCard.tsx` |
| `src/components/LanguageSelector.tsx` | `src/components/FilterSidebar.tsx` |
| `src/components/ThemeToggle.tsx` | `src/components/CrisisBanner.tsx` |
| `src/lib/i18n/` (framework, detect, translate) | `src/lib/i18n/resources/` (new locale files) |
| `src/lib/offline.ts` (SW patterns) | `src/lib/mental-health/offline.ts` (resource cache) |
| `next.config.mjs` (PWA, image domains) | New routes under `/app/(mental)/` route group |
| `tailwind` / CSS variables (if added) | New components use same design tokens |

**Route structure:**
```
/app/(heat)/...           # Existing Heat Bell routes
/app/(mental)/
  ├── layout.tsx          # CrisisBanner provider
  ├── page.tsx            # Landing
  ├── search/page.tsx
  ├── resource/[id]/page.tsx
  ├── crisis/page.tsx
  ├── checkin/page.tsx
  └── card/page.tsx
```

## 13. 10-15 Day Schedule (Solo)

| Days | Deliverable |
|------|-------------|
| 1-2 | Repo setup: route group, shared components, i18n framework, PWA config |
| 2-3 | Data pipeline: SAMHSA CSV → JSON, OSM query, merge + dedupe for 5 metros, validation |
| 3-4 | Core lib: types, filters, recommend, crisis, checkin, pdf — all with Vitest |
| 4-5 | API routes: geocode, resources, crisis/local, translate |
| 5-7 | UI: landing, search (list+map), resource detail, crisis page |
| 7-8 | Mood check-in + trends chart + PDF export |
| 8-9 | Printable crisis card generator |
| 9-10 | Offline: SW, cache strategies, offline banner, background sync |
| 10-11 | i18n: 7 locale files, RTL support, LLM translate integration |
| 11-12 | Polish: accessibility, mobile, error states, loading skeletons |
| 12-13 | Demo seeding: 5 metros, verify data, screenshot/record |
| 13-14 | Documentation: README, architecture diagram, AI_USE.md |
| 14-15 | Buffer / bug bash / video recording |

## 14. Demo Script (2-3 min Video)

1. **0:00** Division + team: "Cosmo Hacks 2026, [division] division."
2. **0:10** Problem: "1 in 5 teens needs mental health support; finding the right help takes weeks."
3. **0:25** Live search: "Los Angeles, teen, Spanish, Medicaid" → map + list in < 200ms
4. **0:45** Crisis mode: one-tap 988, local mobile crisis team appears
5. **1:05** Resource card: insurance badges, languages, telehealth, wait time, save
6. **1:25** Mood check-in: 3 taps, trend chart, export PDF
7. **1:45** Printable crisis card: generates wallet PDF with user's resources
8. **2:00** Offline: toggle airplane mode, search still works, banner shows cached date
9. **2:15** Architecture: pure core, deterministic filters, LLM only translates
10. **2:30** Repo + live URL + thanks

---

**Status**: Draft — ready for review and approval.
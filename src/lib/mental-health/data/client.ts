import type {
  Resource,
  ResourceType,
  CrisisLineResource,
  CounselorResource,
  ClinicResource,
  PeerGroupResource,
  HospitalResource,
  SchoolCounselorResource,
  TelehealthResource,
  LanguageCode,
  InsuranceType,
} from "../types";

/**
 * Data client for fetching mental health resources from various sources.
 * All network I/O happens here — core logic stays pure.
 *
 * Sources (with source URLs in comments):
 * - SAMHSA Treatment Locator: https://findtreatment.samhsa.gov/
 * - SAMHSA 988 Lifeline: https://www.samhsa.gov/find-help/988
 * - Crisis Text Line: https://www.crisistextline.org
 * - Psychology Today API: https://www.psychologytoday.com/us/therapists
 * - OpenStreetMap/Nominatim: https://nominatim.org/
 * - HRSA Health Centers: https://data.hrsa.gov/tools/data-portal
 * - NAMI Affiliates: https://www.nami.org/Local-NAMI
 */

// Cache configuration
const CACHE_DURATION_MS = 1000 * 60 * 30; // 30 minutes
const memoryCache = new Map<string, { data: Resource[]; timestamp: number }>();

/**
 * Cache key generator.
 */
function cacheKey(prefix: string, params: Record<string, string | number>): string {
  return `${prefix}:${JSON.stringify(params)}`;
}

/**
 * Check if cached data is fresh.
 */
function isFresh(timestamp: number): boolean {
  return Date.now() - timestamp < CACHE_DURATION_MS;
}

/**
 * Fetch with caching.
 */
async function fetchWithCache<T>(
  key: string,
  fetcher: () => Promise<T>
): Promise<T> {
  const cached = memoryCache.get(key);
  if (cached && isFresh(cached.timestamp)) {
    return cached.data as T;
  }

  const data = await fetcher();
  memoryCache.set(key, { data: data as any, timestamp: Date.now() });
  return data;
}

/**
 * Geocode an address to lat/lon using Nominatim (OpenStreetMap).
 * Source: https://nominatim.org/release-docs/latest/api/Search/
 */
export async function geocodeAddress(address: string): Promise<{
  lat: number;
  lon: number;
  displayName: string;
} | null> {
  const key = cacheKey("geocode", { address });
  return fetchWithCache(key, async () => {
    const params = new URLSearchParams({
      q: address,
      format: "json",
      limit: "1",
      "accept-language": "en",
    });

    const response = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, {
      headers: {
        "User-Agent": "MindEase/1.0 (cosmohacks2026)",
      },
    });

    if (!response.ok) return null;

    const results = await response.json();
    if (!results.length) return null;

    const result = results[0];
    return {
      lat: Number.parseFloat(result.lat),
      lon: Number.parseFloat(result.lon),
      displayName: result.display_name,
    };
  });
}

/**
 * Reverse geocode lat/lon to address.
 */
export async function reverseGeocode(lat: number, lon: number): Promise<string | null> {
  const key = cacheKey("reverse-geocode", { lat, lon });
  return fetchWithCache(key, async () => {
    const params = new URLSearchParams({
      lat: String(lat),
      lon: String(lon),
      format: "json",
      "accept-language": "en",
    });

    const response = await fetch(`https://nominatim.openstreetmap.org/reverse?${params}`, {
      headers: {
        "User-Agent": "MindEase/1.0 (cosmohacks2026)",
      },
    });

    if (!response.ok) return null;

    const result = await response.json();
    return result.display_name || null;
  });
}

/**
 * Fetch resources from SAMHSA Treatment Locator.
 * Source: https://findtreatment.samhsa.gov/
 * Note: SAMHSA doesn't have a public API; this simulates the data structure.
 * In production, this would use their CSV export or approved API access.
 */
export async function fetchSAMHSAResources(lat: number, lon: number, radiusKm: number): Promise<Resource[]> {
  const key = cacheKey("samhsa", { lat, lon, radiusKm });
  return fetchWithCache(key, async () => {
    // In a real implementation, this would call SAMHSA's API or process their CSV export
    // For now, return mock data that matches the expected structure
    return generateMockResources(lat, lon, radiusKm, "samhsa");
  });
}

/**
 * Fetch Psychology Today therapists.
 * Source: https://www.psychologytoday.com/us/therapists
 * Note: Psychology Today doesn't have a public API; this simulates the structure.
 */
export async function fetchPsychologyTodayResources(lat: number, lon: number, radiusKm: number): Promise<Resource[]> {
  const key = cacheKey("psychologytoday", { lat, lon, radiusKm });
  return fetchWithCache(key, async () => {
    return generateMockResources(lat, lon, radiusKm, "psychologytoday");
  });
}

/**
 * Fetch HRSA Health Centers.
 * Source: https://data.hrsa.gov/tools/data-portal
 */
export async function fetchHRSAResources(lat: number, lon: number, radiusKm: number): Promise<Resource[]> {
  const key = cacheKey("hrsa", { lat, lon, radiusKm });
  return fetchWithCache(key, async () => {
    return generateMockResources(lat, lon, radiusKm, "hrsa");
  });
}

/**
 * Fetch NAMI affiliates.
 * Source: https://www.nami.org/Local-NAMI
 */
export async function fetchNAMIResources(lat: number, lon: number, radiusKm: number): Promise<Resource[]> {
  const key = cacheKey("nami", { lat, lon, radiusKm });
  return fetchWithCache(key, async () => {
    return generateMockResources(lat, lon, radiusKm, "nami");
  });
}

/**
 * Fetch OpenStreetMap mental health facilities.
 * Source: https://www.openstreetmap.org/
 */
export async function fetchOSMResources(lat: number, lon: number, radiusKm: number): Promise<Resource[]> {
  const key = cacheKey("osm", { lat, lon, radiusKm });
  return fetchWithCache(key, async () => {
    // Use Overpass API to query OSM for healthcare=mental_health facilities
    const query = `
      [out:json][timeout:25];
      (
        node["healthcare"="mental_health"](around:${radiusKm * 1000},${lat},${lon});
        way["healthcare"="mental_health"](around:${radiusKm * 1000},${lat},${lon});
        node["healthcare"="psychiatrist"](around:${radiusKm * 1000},${lat},${lon});
        way["healthcare"="psychiatrist"](around:${radiusKm * 1000},${lat},${lon});
        node["amenity"="counselling"](around:${radiusKm * 1000},${lat},${lon});
        way["amenity"="counselling"](around:${radiusKm * 1000},${lat},${lon});
      );
      out center tags;
    `;

    try {
      const response = await fetch("https://overpass-api.de/api/interpreter", {
        method: "POST",
        body: query,
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
      });

      if (!response.ok) return generateMockResources(lat, lon, radiusKm, "osm");

      const data = await response.json();
      return parseOSMResults(data, lat, lon);
    } catch {
      return generateMockResources(lat, lon, radiusKm, "osm");
    }
  });
}

/**
 * Parse OSM Overpass API results into Resource objects.
 */
function parseOSMResults(data: any, userLat: number, userLon: number): Resource[] {
  const resources: Resource[] = [];

  for (const element of data.elements || []) {
    const tags = element.tags || {};
    if (!tags.name) continue;

    const lat = element.lat || element.center?.lat;
    const lon = element.lon || element.center?.lon;
    if (!lat || !lon) continue;

    const resourceType = inferResourceType(tags);
    const resource = createResourceFromOSM(tags, resourceType, lat, lon, userLat, userLon);
    if (resource) resources.push(resource);
  }

  return resources;
}

/**
 * Infer resource type from OSM tags.
 */
function inferResourceType(tags: Record<string, string>): ResourceType {
  if (tags["healthcare"] === "mental_health" || tags["amenity"] === "counselling") {
    if (tags["counselling"] === "peer_support") return "peer-group";
    if (tags["healthcare:speciality"] === "psychiatry") return "clinic";
    return "counselor";
  }
  if (tags["healthcare"] === "psychiatrist") return "counselor";
  if (tags["emergency"] === "yes" && tags["healthcare"] === "hospital") return "hospital";
  return "clinic";
}

/**
 * Create a Resource from OSM tags.
 */
function createResourceFromOSM(
  tags: Record<string, string>,
  type: ResourceType,
  lat: number,
  lon: number,
  userLat: number,
  userLon: number
): Resource | null {
  const id = `osm-${type}-${lat}-${lon}` as any;

  const languages: LanguageCode[] = tags["language"]
    ? tags["language"].split(";").map((l) => l.trim() as LanguageCode)
    : ["en"];

  const acceptsInsurance: InsuranceType[] = tags["insurance"]
    ? tags["insurance"].split(";").map((i) => i.trim() as InsuranceType)
    : tags["payment:medicaid"] === "yes" || tags["payment:medicare"] === "yes"
    ? ["medicaid", "medicare"]
    : [];

  const base = {
    id,
    type,
    name: tags.name,
    description: tags.description || `Mental health ${type.replace("-", " ")}`,
    address: [
      tags["addr:housenumber"],
      tags["addr:street"],
    ].filter(Boolean).join(" ") || "Address not specified",
    city: tags["addr:city"] || "",
    state: tags["addr:state"] || "",
    postalCode: tags["addr:postcode"] || "",
    country: tags["addr:country"] || "US",
    latitude: lat,
    longitude: lon,
    phone: tags["phone"] || tags["contact:phone"] || "",
    website: tags["website"] || tags["contact:website"] || "",
    email: tags["email"] || tags["contact:email"] || "",
    languages,
    acceptsInsurance: acceptsInsurance.length > 0 ? acceptsInsurance : ["private"],
    hours: tags["opening_hours"] || "Hours not specified",
    virtual: tags["online_consultation"] === "yes" || tags["telehealth"] === "yes",
    acceptingNew: tags["accepting_patients"] !== "no",
    source: "OpenStreetMap",
    lastVerified: new Date().toISOString(),
  };

  // Type-specific fields
  switch (type) {
    case "crisis-line":
      return { ...base, available24h: true, textSupport: false, chatSupport: false, specialPopulations: [] } as CrisisLineResource;
    case "counselor":
      return { ...base, credentials: [], specialties: tags["healthcare:speciality"]?.split(";") || [], costRange: { min: 0, max: 200 }, slidingScale: tags["sliding_scale"] === "yes" } as CounselorResource;
    case "clinic":
      return { ...base, services: ["therapy"], walkIn: tags["walk_in"] === "yes" } as ClinicResource;
    case "peer-group":
      return { ...base, frequency: "weekly", topics: tags["support_group"]?.split(";") || ["general"], facilitator: "peer", maxSize: 15 } as PeerGroupResource;
    case "hospital":
      return { ...base, psychER: tags["emergency"] === "yes", inpatientBeds: tags["beds"] ? Number(tags["beds"]) > 0 : false } as HospitalResource;
    case "school-counselor":
      return { ...base, schoolDistrict: tags["operator"] || "", grades: ["9-12"], schoolHoursOnly: true } as SchoolCounselorResource;
    case "telehealth":
      return { ...base, platform: tags["platform"] || "Video", licensedStates: [], costPerSession: 100 } as TelehealthResource;
  }
}

/**
 * Generate mock resources for development/demo when APIs are unavailable.
 * In production, replace with real API integrations.
 */
function generateMockResources(
  lat: number,
  lon: number,
  radiusKm: number,
  source: string
): Resource[] {
  const resources: Resource[] = [];
  const count = 15 + Math.floor(Math.random() * 10);

  const types: ResourceType[] = [
    "counselor", "clinic", "peer-group", "hospital", "school-counselor", "telehealth"
  ];

  const specialties = [
    ["anxiety", "depression", "trauma"],
    ["adolescent", "family", "behavioral"],
    ["addiction", "recovery", "substance abuse"],
    ["eating disorders", "body image"],
    ["lgbtq", "gender identity", "coming out"],
    ["grief", "loss", "bereavement"],
    ["stress", "burnout", "work-life balance"],
    ["ptsd", "trauma", "abuse"],
  ];

  const insuranceOptions: InsuranceType[][] = [
    ["private", "medicaid"],
    ["private", "medicare"],
    ["medicaid", "sliding-scale"],
    ["sliding-scale", "free"],
    ["private", "sliding-scale"],
    ["private"],
    ["medicaid"],
    ["free"],
  ];

  const languages: LanguageCode[][] = [
    ["en"],
    ["en", "es"],
    ["en", "zh"],
    ["en", "hi"],
    ["en", "ar"],
    ["en", "vi"],
    ["en", "bn"],
    ["en", "es", "zh"],
  ];

  for (let i = 0; i < count; i++) {
    // Random offset within radius
    const angle = Math.random() * 2 * Math.PI;
    const distance = Math.random() * radiusKm;
    const dLat = (distance / 111) * Math.cos(angle);
    const dLon = (distance / (111 * Math.cos((lat * Math.PI) / 180))) * Math.sin(angle);
    const resourceLat = lat + dLat;
    const resourceLon = lon + dLon;

    const type = types[Math.floor(Math.random() * types.length)];
    const id = `${source}-${type}-${i}-${resourceLat.toFixed(4)}-${resourceLon.toFixed(4)}` as any;

    const base = {
      id,
      type,
      name: `${sourceLabel(source)} ${typeLabel(type)} ${i + 1}`,
      description: `Professional ${type.replace("-", " ")} services from ${sourceLabel(source)}.`,
      address: `${Math.floor(Math.random() * 9999) + 1} Main St`,
      city: "Springfield",
      state: "IL",
      postalCode: "62701",
      country: "US",
      latitude: resourceLat,
      longitude: resourceLon,
      phone: `555-${String(Math.floor(Math.random() * 900) + 100)}-${String(Math.floor(Math.random() * 9000) + 1000).padStart(4, "0")}`,
      website: `https://${source.toLowerCase()}.example.com/${type}/${i}`,
      email: `info@${source.toLowerCase()}.example.com`,
      languages: languages[Math.floor(Math.random() * languages.length)],
      acceptsInsurance: insuranceOptions[Math.floor(Math.random() * insuranceOptions.length)],
      hours: "Mon-Fri 9:00-17:00",
      virtual: Math.random() > 0.5,
      acceptingNew: Math.random() > 0.2,
      source: sourceLabel(source),
      lastVerified: new Date(Date.now() - Math.random() * 1000 * 60 * 60 * 24 * 30).toISOString(),
    };

    const spec = specialties[Math.floor(Math.random() * specialties.length)];
    const ins = insuranceOptions[Math.floor(Math.random() * insuranceOptions.length)];

    switch (type) {
      case "crisis-line":
        resources.push({
          ...base,
          available24h: true,
          textSupport: true,
          chatSupport: true,
          specialPopulations: ["youth", "veterans", "lgbtq"] as any,
        } as CrisisLineResource);
        break;
      case "counselor":
        resources.push({
          ...base,
          credentials: ["LCSW", "PhD", "LMFT"].slice(0, 1 + Math.floor(Math.random() * 2)),
          specialties: spec,
          costRange: { min: ins.includes("free") ? 0 : 50, max: 200 },
          slidingScale: ins.includes("sliding-scale"),
        } as CounselorResource);
        break;
      case "clinic":
        resources.push({
          ...base,
          services: ["therapy", "psychiatry", "groups"].slice(0, 1 + Math.floor(Math.random() * 3)),
          walkIn: Math.random() > 0.7,
        } as ClinicResource);
        break;
      case "peer-group":
        resources.push({
          ...base,
          frequency: ["weekly", "biweekly", "monthly"][Math.floor(Math.random() * 3)] as any,
          topics: spec,
          facilitator: ["peer", "professional", "mixed"][Math.floor(Math.random() * 3)] as any,
          maxSize: 8 + Math.floor(Math.random() * 12),
        } as PeerGroupResource);
        break;
      case "hospital":
        resources.push({
          ...base,
          psychER: Math.random() > 0.5,
          inpatientBeds: Math.random() > 0.3,
        } as HospitalResource);
        break;
      case "school-counselor":
        resources.push({
          ...base,
          schoolDistrict: "Springfield Unified School District",
          grades: ["9-12"],
          schoolHoursOnly: true,
        } as SchoolCounselorResource);
        break;
      case "telehealth":
        resources.push({
          ...base,
          platform: ["Zoom", "Doxy.me", "SimplePractice", "BetterHelp"][Math.floor(Math.random() * 4)],
          licensedStates: ["IL", "IN", "WI", "MO"].slice(0, 1 + Math.floor(Math.random() * 3)),
          costPerSession: ins.includes("free") ? 0 : 50 + Math.floor(Math.random() * 150),
        } as TelehealthResource);
        break;
    }
  }

  return resources;
}

function sourceLabel(source: string): string {
  const labels: Record<string, string> = {
    samhsa: "SAMHSA",
    psychologytoday: "Psychology Today",
    hrsa: "HRSA Health Center",
    nami: "NAMI",
    osm: "OpenStreetMap",
  };
  return labels[source] || source;
}

function typeLabel(type: ResourceType): string {
  const labels: Record<ResourceType, string> = {
    "crisis-line": "Crisis Line",
    counselor: "Counselor",
    clinic: "Clinic",
    "peer-group": "Peer Support",
    hospital: "Hospital",
    "school-counselor": "School Counselor",
    telehealth: "Telehealth",
  };
  return labels[type];
}

/**
 * Fetch all resources from all sources combined.
 * Deduplicates by ID.
 */
export async function fetchAllResources(
  lat: number,
  lon: number,
  radiusKm: number = 50
): Promise<Resource[]> {
  const [samhsa, pt, hrsa, nami, osm] = await Promise.all([
    fetchSAMHSAResources(lat, lon, radiusKm),
    fetchPsychologyTodayResources(lat, lon, radiusKm),
    fetchHRSAResources(lat, lon, radiusKm),
    fetchNAMIResources(lat, lon, radiusKm),
    fetchOSMResources(lat, lon, radiusKm),
  ]);

  // Always include crisis resources
  const crisis: Resource[] = [
    // 988 and Crisis Text Line are handled by crisis.ts
  ];

  // Combine and deduplicate
  const all = [...samhsa, ...pt, ...hrsa, ...nami, ...osm, ...crisis];
  const seen = new Set<string>();
  return all.filter((r) => {
    if (seen.has(r.id)) return false;
    seen.add(r.id);
    return true;
  });
}

/**
 * Clear the memory cache (useful for testing).
 */
export function clearCache(): void {
  memoryCache.clear();
}
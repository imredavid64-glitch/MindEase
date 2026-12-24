import { NextResponse } from "next/server";
import { assessCrisisRisk, getAllCrisisResources, sortCrisisResources } from "@/lib/mental-health/crisis";

/**
 * Crisis API - returns crisis resources and risk assessment.
 * No auth required - crisis help must be accessible immediately.
 *
 * Query params: lat, lon, text (optional for risk assessment), lang
 */

export async function GET(request: Request): Promise<NextResponse> {
  const { searchParams } = new URL(request.url);

  // Optional location for sorting by distance
  const lat = Number(searchParams.get("lat"));
  const lon = Number(searchParams.get("lon"));

  // Optional text for crisis risk assessment
  const text = searchParams.get("text") || "";
  const lang = searchParams.get("lang") || "en";

  try {
    // Get crisis resources
    let resources = getAllCrisisResources();

    // Sort by distance if location provided
    if (!Number.isNaN(lat) && !Number.isNaN(lon)) {
      resources = sortCrisisResources(resources).map((r) => {
        // Add distance for display
        const R = 6371;
        const dLat = ((r.latitude - lat) * Math.PI) / 180;
        const dLon = ((r.longitude - lon) * Math.PI) / 180;
        const a =
          Math.sin(dLat / 2) ** 2 +
          Math.cos((lat * Math.PI) / 180) *
            Math.cos((r.latitude * Math.PI) / 180) *
            Math.sin(dLon / 2) ** 2;
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        const distanceKm = R * c;
        return { ...r, distanceKm };
      });
    }

    // Assess crisis risk if text provided
    const risk = text ? assessCrisisRisk(text) : "low";
    const requiresEscalation = risk === "imminent" || risk === "high";

    return NextResponse.json(
      {
        resources,
        risk,
        requiresEscalation,
        text: text ? "assessed" : "not provided",
        lang,
        timestamp: new Date().toISOString(),
      },
      {
        headers: {
          // No caching for crisis data - must be fresh
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      }
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to get crisis resources" },
      { status: 500 }
    );
  }
}

/**
 * POST endpoint for crisis risk assessment with longer text.
 * Accepts JSON body: { text: string }
 */
export async function POST(request: Request): Promise<NextResponse> {
  try {
    const body = await request.json();
    const text = body?.text || "";
    const lang = body?.lang || "en";

    if (!text.trim()) {
      return NextResponse.json(
        { error: "Text is required" },
        { status: 400 }
      );
    }

    const risk = assessCrisisRisk(text);
    const requiresEscalation = risk === "imminent" || risk === "high";

    const resources = getAllCrisisResources();

    return NextResponse.json(
      {
        risk,
        requiresEscalation,
        resources: requiresEscalation ? resources : [],
        lang,
        timestamp: new Date().toISOString(),
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      }
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to assess crisis risk" },
      { status: 500 }
    );
  }
}
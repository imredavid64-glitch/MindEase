import { NextResponse } from "next/server";
import { CRISIS_LINES_CHECKED, assessCrisisRisk, getAllCrisisResources } from "@/lib/mental-health/crisis";

/**
 * Crisis lines and wording check.
 *
 * GET returns the national lines. It takes no parameters, so nothing about the caller is
 * in the URL. POST checks a piece of text for crisis wording; the text is read from the
 * body, never echoed back and never stored. Both responses are no-store.
 *
 * The lines are US-only (988, Crisis Text Line); `region` says so, so clients can tell
 * people elsewhere to look up a local line.
 */

const NO_STORE = { "Cache-Control": "no-store" } as const;

const linesPayload = () => ({
  region: "US",
  checked: CRISIS_LINES_CHECKED,
  resources: getAllCrisisResources(),
});

export async function GET(): Promise<NextResponse> {
  return NextResponse.json(linesPayload(), { headers: NO_STORE });
}

export async function POST(request: Request): Promise<NextResponse> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Body must be JSON." }, { status: 400, headers: NO_STORE });
  }

  const text = (body as { text?: unknown } | null)?.text;
  if (typeof text !== "string" || !text.trim()) {
    return NextResponse.json({ error: "text must be a non-empty string." }, { status: 400, headers: NO_STORE });
  }

  const risk = assessCrisisRisk(text.slice(0, 2000));
  return NextResponse.json(
    { risk, requiresEscalation: risk === "imminent" || risk === "high", ...linesPayload() },
    { headers: NO_STORE }
  );
}

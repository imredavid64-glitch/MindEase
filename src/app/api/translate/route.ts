import { NextResponse } from "next/server";
import { TRANSLATIONS, SUPPORTED_LANGUAGES, type LanguageCode } from "@/lib/mental-health/i18n/translations";

/**
 * Translate API - returns pre-validated translations for a language.
 *
 * Design: LLM only translates user-facing copy we've pre-validated.
 * Never uses LLM for crisis/safety content.
 * All translations are glossary-locked for medical terms.
 *
 * Query params: lang (required), keys (optional comma-separated list)
 */

export async function GET(request: Request): Promise<NextResponse> {
  const { searchParams } = new URL(request.url);

  const lang = searchParams.get("lang") as LanguageCode;
  const keysParam = searchParams.get("keys");

  if (!lang || !SUPPORTED_LANGUAGES.includes(lang)) {
    return NextResponse.json(
      { error: `Unsupported language. Supported: ${SUPPORTED_LANGUAGES.join(", ")}` },
      { status: 400 }
    );
  }

  let keys: string[];
  if (keysParam) {
    keys = keysParam.split(",").map((k) => k.trim()).filter(Boolean);
  } else {
    keys = Object.keys(TRANSLATIONS);
  }

  const result: Record<string, string> = {};
  const missing: string[] = [];

  for (const key of keys) {
    const entry = TRANSLATIONS[key];
    if (entry) {
      result[key] = entry[lang] || entry.en || key;
    } else {
      missing.push(key);
    }
  }

  return NextResponse.json(
    {
      lang,
      translations: result,
      missing: missing.length > 0 ? missing : undefined,
      timestamp: new Date().toISOString(),
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800",
      },
    }
  );
}

/**
 * POST endpoint for getting translations for many keys at once.
 * Body: { lang: LanguageCode, keys: string[] }
 */
export async function POST(request: Request): Promise<NextResponse> {
  try {
    const body = await request.json();
    const lang = body?.lang as LanguageCode;
    const keys = body?.keys as string[];

    if (!lang || !SUPPORTED_LANGUAGES.includes(lang)) {
      return NextResponse.json(
        { error: `Unsupported language. Supported: ${SUPPORTED_LANGUAGES.join(", ")}` },
        { status: 400 }
      );
    }

    if (!Array.isArray(keys)) {
      return NextResponse.json(
        { error: "keys must be an array" },
        { status: 400 }
      );
    }

    const result: Record<string, string> = {};
    const missing: string[] = [];

    for (const key of keys) {
      const entry = TRANSLATIONS[key];
      if (entry) {
        result[key] = entry[lang] || entry.en || key;
      } else {
        missing.push(key);
      }
    }

    return NextResponse.json(
      {
        lang,
        translations: result,
        missing: missing.length > 0 ? missing : undefined,
        timestamp: new Date().toISOString(),
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800",
        },
      }
    );
  } catch {
    return NextResponse.json(
      { error: "Invalid request body" },
      { status: 400 }
    );
  }
}
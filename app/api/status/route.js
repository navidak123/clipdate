import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export const runtime = "nodejs";

export async function GET() {
  const c = cookies();
  return NextResponse.json({
    google: {
      connected: !!c.get("g_access"),
      email: c.get("g_email")?.value || null,
    },
    microsoft: {
      connected: !!c.get("ms_access"),
      email: c.get("ms_email")?.value || null,
    },
    providers: {
      gemini: !!process.env.GEMINI_API_KEY,
      anthropic: !!process.env.ANTHROPIC_API_KEY,
      openai: !!process.env.OPENAI_API_KEY,
    },
  });
}

import { NextResponse } from "next/server";
import { getAuthUrl } from "../../../../lib/google";

export const runtime = "nodejs";

export async function GET() {
  if (!process.env.GOOGLE_CLIENT_ID) {
    return NextResponse.json({ error: "Google OAuth not configured" }, { status: 500 });
  }
  return NextResponse.redirect(getAuthUrl());
}

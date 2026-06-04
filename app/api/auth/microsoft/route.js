import { NextResponse } from "next/server";
import { getAuthUrl } from "../../../../lib/microsoft";

export const runtime = "nodejs";

export async function GET() {
  if (!process.env.MICROSOFT_CLIENT_ID) {
    return NextResponse.json({ error: "Microsoft OAuth not configured" }, { status: 500 });
  }
  return NextResponse.redirect(getAuthUrl());
}

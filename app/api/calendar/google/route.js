import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { insertEvent } from "../../../../lib/google";

export const runtime = "nodejs";

export async function POST(req) {
  const token = cookies().get("g_access")?.value;
  if (!token) {
    return NextResponse.json({ error: "Not connected to Google. Click Connect Google." }, { status: 401 });
  }
  try {
    const { events } = await req.json();
    let added = 0;
    for (const ev of events || []) {
      await insertEvent(token, ev);
      added++;
    }
    return NextResponse.json({ added });
  } catch (e) {
    const msg = /401|invalid|expired/i.test(e.message)
      ? "Google session expired. Click Connect Google again."
      : e.message;
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

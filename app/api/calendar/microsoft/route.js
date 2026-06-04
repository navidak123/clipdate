import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { insertEvent } from "../../../../lib/microsoft";

export const runtime = "nodejs";

export async function POST(req) {
  const token = cookies().get("ms_access")?.value;
  if (!token) {
    return NextResponse.json({ error: "Not connected to Outlook. Click Connect Outlook." }, { status: 401 });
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
      ? "Outlook session expired. Click Connect Outlook again."
      : e.message;
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

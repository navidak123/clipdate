import { NextResponse } from "next/server";
import { extractEvents } from "../../../lib/ai";

export const runtime = "nodejs";

export async function POST(req) {
  try {
    const { text, image, provider, apiKey } = await req.json();
    if (!text?.trim() && !image?.base64) {
      return NextResponse.json({ error: "Add an image or some text first." }, { status: 400 });
    }
    const events = await extractEvents({ provider, apiKey, text, image, now: new Date() });
    return NextResponse.json({ events });
  } catch (e) {
    return NextResponse.json({ error: e.message || "Parse failed" }, { status: 400 });
  }
}

import { buildIcs } from "../../../lib/ics";

export const runtime = "nodejs";

export async function POST(req) {
  const { events } = await req.json();
  const ics = buildIcs(events || []);
  return new Response(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="events.ics"',
    },
  });
}

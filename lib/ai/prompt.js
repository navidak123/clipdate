// Shared prompt + response parsing for every AI provider.

const TEMPLATE = `You extract calendar events from images and/or text.
Today's date is {{TODAY}} ({{WEEKDAY}}). The user's timezone is {{TZ}}.

Return ONLY a JSON object, no prose, of the form:
{
  "events": [
    {
      "title": "string",
      "start": "YYYY-MM-DDTHH:MM:SS",   // local time, no timezone suffix
      "end": "YYYY-MM-DDTHH:MM:SS",      // optional; omit if unknown
      "allDay": false,                    // true for date-only events
      "location": "string",              // optional
      "attendees": ["email-or-name"],    // optional; emails preferred
      "description": "string"            // optional context
    }
  ]
}

Rules:
- Resolve relative dates ("tomorrow", "next Friday", "tonight") against today's date.
- If only a date is given (no time), set allDay=true and start="YYYY-MM-DD".
- If a time has no explicit end, omit "end" (a default duration is applied later).
- Use 24-hour times. Assume the current year if none is given.
- If no events can be found, return {"events": []}.`;

export function buildSystem(now = new Date()) {
  let tz = "UTC";
  try {
    tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {}
  return TEMPLATE
    .replace("{{TODAY}}", now.toISOString().slice(0, 10))
    .replace("{{WEEKDAY}}", now.toLocaleDateString("en-US", { weekday: "long" }))
    .replace("{{TZ}}", tz);
}

export function buildUserText(text) {
  return text && text.trim()
    ? `Extract events from the image (if any) and this text:\n\n${text}`
    : "Extract all events from the image.";
}

// Tolerant JSON parse: handles raw JSON or JSON wrapped in prose/code fences.
export function parseEventsJson(raw) {
  if (!raw) return [];
  let str = raw.trim();
  const start = str.indexOf("{");
  const end = str.lastIndexOf("}");
  if (start !== -1 && end !== -1) str = str.slice(start, end + 1);
  let parsed;
  try {
    parsed = JSON.parse(str);
  } catch {
    throw new Error("The AI returned an unreadable response. Try again.");
  }
  return Array.isArray(parsed.events) ? parsed.events : [];
}

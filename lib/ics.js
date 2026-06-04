import { normalize } from "./event";

function dt(iso) {
  // local floating time -> ICS basic format YYYYMMDDTHHMMSS
  return iso.replace(/[-:]/g, "").slice(0, 15);
}
function dateOnly(d) {
  return d.replace(/-/g, "");
}
function esc(s = "") {
  return String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
}
function uid() {
  return Math.random().toString(36).slice(2) + "@clipdate";
}

export function buildIcs(events) {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Clipdate//EN",
    "CALSCALE:GREGORIAN",
  ];
  const stamp = dt(new Date().toISOString().slice(0, 19));

  for (const ev of events) {
    const n = normalize(ev);
    lines.push("BEGIN:VEVENT");
    lines.push("UID:" + uid());
    lines.push("DTSTAMP:" + stamp);
    if (n.allDay) {
      lines.push("DTSTART;VALUE=DATE:" + dateOnly(n.startDate));
      lines.push("DTEND;VALUE=DATE:" + dateOnly(n.endDate));
    } else {
      lines.push("DTSTART:" + dt(n.start));
      lines.push("DTEND:" + dt(n.end));
    }
    lines.push("SUMMARY:" + esc(n.title || "Untitled event"));
    if (n.location) lines.push("LOCATION:" + esc(n.location));
    if (n.description) lines.push("DESCRIPTION:" + esc(n.description));
    for (const a of n.attendees || []) {
      if (a.includes("@")) lines.push("ATTENDEE:mailto:" + a);
    }
    lines.push("END:VEVENT");
  }

  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}

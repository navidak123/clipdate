// Normalize a parsed event into concrete start/end values.
// Default duration for timed events with no end: 60 minutes.

export function normalize(ev) {
  const allDay = !!ev.allDay || /^\d{4}-\d{2}-\d{2}$/.test(ev.start || "");
  if (allDay) {
    const date = (ev.start || "").slice(0, 10);
    const endDate = ev.end ? ev.end.slice(0, 10) : addDays(date, 1);
    return { ...ev, allDay: true, startDate: date, endDate };
  }
  const start = ev.start;
  const end = ev.end || addMinutes(start, 60);
  return { ...ev, allDay: false, start, end };
}

function addMinutes(iso, mins) {
  const d = new Date(iso);
  if (isNaN(d)) return iso;
  d.setMinutes(d.getMinutes() + mins);
  return toLocalIso(d);
}

function addDays(dateStr, days) {
  const d = new Date(dateStr + "T00:00:00");
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function toLocalIso(d) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export const TIMEZONE =
  process.env.DEFAULT_TIMEZONE ||
  Intl.DateTimeFormat().resolvedOptions().timeZone ||
  "UTC";

import { normalize, TIMEZONE } from "./event";

const AUTH = "https://accounts.google.com/o/oauth2/v2/auth";
const TOKEN = "https://oauth2.googleapis.com/token";
const SCOPE = "https://www.googleapis.com/auth/calendar.events";

function baseUrl() {
  return process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
}
function redirectUri() {
  return `${baseUrl()}/api/auth/google/callback`;
}

export function getAuthUrl(state) {
  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID,
    redirect_uri: redirectUri(),
    response_type: "code",
    scope: SCOPE,
    access_type: "offline",
    prompt: "consent",
    state: state || "",
  });
  return `${AUTH}?${params}`;
}

export async function exchangeCode(code) {
  const res = await fetch(TOKEN, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      redirect_uri: redirectUri(),
      grant_type: "authorization_code",
    }),
  });
  if (!res.ok) throw new Error("Google token exchange failed: " + (await res.text()));
  return res.json();
}

export async function getEmail(accessToken) {
  try {
    const res = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!res.ok) return "";
    const data = await res.json();
    return data.email || "";
  } catch {
    return "";
  }
}

export async function insertEvent(accessToken, ev) {
  const n = normalize(ev);
  const body = {
    summary: n.title || "Untitled event",
    location: n.location || undefined,
    description: n.description || undefined,
    attendees: (n.attendees || [])
      .filter((a) => a.includes("@"))
      .map((email) => ({ email })),
    start: n.allDay
      ? { date: n.startDate }
      : { dateTime: n.start, timeZone: TIMEZONE },
    end: n.allDay
      ? { date: n.endDate }
      : { dateTime: n.end, timeZone: TIMEZONE },
  };

  const res = await fetch(
    "https://www.googleapis.com/calendar/v3/calendars/primary/events?sendUpdates=all",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    }
  );
  if (!res.ok) throw new Error("Google insert failed: " + (await res.text()));
  return res.json();
}

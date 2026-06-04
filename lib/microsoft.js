import { normalize, TIMEZONE } from "./event";

const SCOPE = "openid offline_access Calendars.ReadWrite";

function tenant() {
  return process.env.MICROSOFT_TENANT || "common";
}
function baseUrl() {
  return process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
}
function redirectUri() {
  return `${baseUrl()}/api/auth/microsoft/callback`;
}
function authBase() {
  return `https://login.microsoftonline.com/${tenant()}/oauth2/v2.0`;
}

export function getAuthUrl(state) {
  const params = new URLSearchParams({
    client_id: process.env.MICROSOFT_CLIENT_ID,
    redirect_uri: redirectUri(),
    response_type: "code",
    scope: SCOPE,
    response_mode: "query",
    state: state || "",
  });
  return `${authBase()}/authorize?${params}`;
}

export async function exchangeCode(code) {
  const res = await fetch(`${authBase()}/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: process.env.MICROSOFT_CLIENT_ID,
      client_secret: process.env.MICROSOFT_CLIENT_SECRET,
      redirect_uri: redirectUri(),
      grant_type: "authorization_code",
      scope: SCOPE,
    }),
  });
  if (!res.ok) throw new Error("Microsoft token exchange failed: " + (await res.text()));
  return res.json();
}

export async function getEmail(accessToken) {
  try {
    const res = await fetch("https://graph.microsoft.com/v1.0/me", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!res.ok) return "";
    const data = await res.json();
    return data.mail || data.userPrincipalName || "";
  } catch {
    return "";
  }
}

export async function insertEvent(accessToken, ev) {
  const n = normalize(ev);
  const body = {
    subject: n.title || "Untitled event",
    location: n.location ? { displayName: n.location } : undefined,
    body: n.description ? { contentType: "text", content: n.description } : undefined,
    attendees: (n.attendees || [])
      .filter((a) => a.includes("@"))
      .map((email) => ({ emailAddress: { address: email }, type: "required" })),
    isAllDay: n.allDay || undefined,
    start: n.allDay
      ? { dateTime: n.startDate + "T00:00:00", timeZone: TIMEZONE }
      : { dateTime: n.start, timeZone: TIMEZONE },
    end: n.allDay
      ? { dateTime: n.endDate + "T00:00:00", timeZone: TIMEZONE }
      : { dateTime: n.end, timeZone: TIMEZONE },
  };

  const res = await fetch("https://graph.microsoft.com/v1.0/me/events", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error("Microsoft insert failed: " + (await res.text()));
  return res.json();
}

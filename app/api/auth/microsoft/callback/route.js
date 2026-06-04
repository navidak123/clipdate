import { NextResponse } from "next/server";
import { exchangeCode, getEmail } from "../../../../../lib/microsoft";

export const runtime = "nodejs";

export async function GET(req) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const base = process.env.NEXT_PUBLIC_BASE_URL || url.origin;
  if (!code) return NextResponse.redirect(`${base}/settings?error=microsoft_denied`);

  try {
    const tokens = await exchangeCode(code);
    const email = await getEmail(tokens.access_token);
    const res = NextResponse.redirect(`${base}/settings?connected=microsoft`);
    const secure = base.startsWith("https");
    const maxAge = tokens.expires_in || 3600;
    res.cookies.set("ms_access", tokens.access_token, { httpOnly: true, secure, sameSite: "lax", path: "/", maxAge });
    if (email) res.cookies.set("ms_email", email, { httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
    if (tokens.refresh_token) {
      res.cookies.set("ms_refresh", tokens.refresh_token, { httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
    }
    return res;
  } catch (e) {
    return NextResponse.redirect(`${base}/settings?error=${encodeURIComponent(e.message)}`);
  }
}

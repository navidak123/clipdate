import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST() {
  const res = NextResponse.json({ ok: true });
  for (const name of ["g_access", "g_refresh", "g_email"]) {
    res.cookies.set(name, "", { path: "/", maxAge: 0 });
  }
  return res;
}

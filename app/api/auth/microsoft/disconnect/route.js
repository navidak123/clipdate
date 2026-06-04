import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST() {
  const res = NextResponse.json({ ok: true });
  for (const name of ["ms_access", "ms_refresh", "ms_email"]) {
    res.cookies.set(name, "", { path: "/", maxAge: 0 });
  }
  return res;
}

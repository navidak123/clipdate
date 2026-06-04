"use client";

import Link from "next/link";

export default function Nav({ active }) {
  return (
    <nav className="nav">
      <Link href="/" className="brand">
        <span className="dot" /> Clipdate
      </Link>
      <div className="spacer" />
      <Link href="/" className={`navlink ${active === "home" ? "on" : ""}`}>Home</Link>
      <Link href="/settings" className={`navlink ${active === "settings" ? "on" : ""}`}>Settings</Link>
    </nav>
  );
}

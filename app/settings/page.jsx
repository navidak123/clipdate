"use client";

import { useEffect, useState } from "react";
import Nav from "../Nav";
import { PROVIDERS, loadSettings, saveSettings } from "../../lib/clientSettings";

export default function Settings() {
  const [provider, setProvider] = useState("gemini");
  const [keys, setKeys] = useState({});
  const [status, setStatus] = useState(null);
  const [toast, setToast] = useState(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const s = loadSettings();
    setProvider(s.provider);
    setKeys(s.keys || {});
    refreshStatus();
    // surface OAuth redirect results
    const p = new URLSearchParams(window.location.search);
    if (p.get("connected")) flash("ok", `Connected ${p.get("connected") === "google" ? "Google" : "Outlook"}.`);
    if (p.get("error")) flash("err", decodeURIComponent(p.get("error")));
    if (p.get("connected") || p.get("error")) window.history.replaceState({}, "", "/settings");
  }, []);

  function flash(type, msg) {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 5000);
  }

  function refreshStatus() {
    fetch("/api/status").then((r) => r.json()).then(setStatus).catch(() => {});
  }

  function persist(nextProvider, nextKeys) {
    saveSettings({ provider: nextProvider, keys: nextKeys });
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  }

  function onSave() {
    persist(provider, keys);
    flash("ok", "Settings saved in this browser.");
  }

  async function disconnect(which) {
    await fetch(`/api/auth/${which}/disconnect`, { method: "POST" });
    flash("ok", `Disconnected ${which === "google" ? "Google" : "Outlook"}.`);
    refreshStatus();
  }

  const current = PROVIDERS.find((p) => p.id === provider) || PROVIDERS[0];
  const hostHasKey = status?.providers?.[provider];

  return (
    <div className="wrap">
      <Nav active="settings" />
      <h1 className="page-title">Settings</h1>
      <p className="sub">Everything here is optional and stored only in your browser. The app works out of the box.</p>

      {toast && <div className={`toast ${toast.type}`}>{toast.msg}</div>}

      {/* AI provider */}
      <div className="card">
        <div className="label">AI engine</div>
        <p className="muted" style={{ marginTop: 0 }}>
          Pick which AI reads your images. Leave the key blank to use the site's free shared engine.
        </p>

        <div className="seg">
          {PROVIDERS.map((p) => (
            <button
              key={p.id}
              className={`seg-btn ${provider === p.id ? "on" : ""}`}
              onClick={() => setProvider(p.id)}
            >
              {p.label}{p.free ? " · free" : ""}
            </button>
          ))}
        </div>

        <div className="label" style={{ marginTop: 18 }}>{current.label} API key</div>
        <input
          type="password"
          placeholder={`${current.hint}  (optional — stays in your browser)`}
          value={keys[provider] || ""}
          onChange={(e) => setKeys({ ...keys, [provider]: e.target.value })}
        />
        <div className="muted" style={{ marginTop: 8 }}>
          {keys[provider]
            ? "Using your own key — no shared rate limits."
            : hostHasKey
              ? "No key set — using the site's free shared engine."
              : "No key set and the host hasn't configured one. Add a key to use this provider."}
          {" "}
          <a href={current.url} target="_blank" rel="noreferrer">Get a {current.label} key →</a>
        </div>

        <div className="row" style={{ marginTop: 16 }}>
          <button onClick={onSave}>{saved ? "Saved ✓" : "Save"}</button>
          {keys[provider] && (
            <button className="secondary" onClick={() => { const k = { ...keys, [provider]: "" }; setKeys(k); persist(provider, k); flash("ok", "Key cleared."); }}>
              Clear key
            </button>
          )}
        </div>
      </div>

      {/* Calendars */}
      <div className="card">
        <div className="label">Connected calendars</div>
        <p className="muted" style={{ marginTop: 0 }}>Connect an account to add events with one click. You can connect both.</p>

        <Account
          name="Google Calendar"
          connected={status?.google?.connected}
          email={status?.google?.email}
          onConnect={() => (window.location.href = "/api/auth/google")}
          onDisconnect={() => disconnect("google")}
        />
        <Account
          name="Microsoft Outlook"
          connected={status?.microsoft?.connected}
          email={status?.microsoft?.email}
          onConnect={() => (window.location.href = "/api/auth/microsoft")}
          onDisconnect={() => disconnect("microsoft")}
        />

        <p className="muted" style={{ marginTop: 4 }}>
          No account needed for the <b>.ics download</b> option on the home page — it works with any calendar.
        </p>
      </div>

      <p className="muted" style={{ textAlign: "center" }}>
        Keys and preferences live in this browser's local storage. Clearing your browser data removes them.
      </p>
    </div>
  );
}

function Account({ name, connected, email, onConnect, onDisconnect }) {
  return (
    <div className="account">
      <div>
        <div className="account-name">{name}</div>
        <div className={connected ? "connected" : "muted"} style={{ fontSize: 13 }}>
          {connected ? `Connected${email ? ` · ${email}` : ""}` : "Not connected"}
        </div>
      </div>
      <div className="spacer" />
      {connected ? (
        <button className="secondary" onClick={onDisconnect}>Disconnect</button>
      ) : (
        <button onClick={onConnect}>Connect</button>
      )}
    </div>
  );
}

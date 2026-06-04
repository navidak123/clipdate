"use client";

import { useEffect, useRef, useState } from "react";
import Nav from "./Nav";
import { activeAi, loadSettings, PROVIDERS } from "../lib/clientSettings";

export default function Home() {
  const [text, setText] = useState("");
  const [image, setImage] = useState(null); // { dataUrl, mediaType, base64 }
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [drag, setDrag] = useState(false);
  const [conn, setConn] = useState({ google: {}, microsoft: {} });
  const [providerLabel, setProviderLabel] = useState("Google Gemini");
  const fileRef = useRef(null);

  useEffect(() => {
    fetch("/api/status").then((r) => r.json()).then(setConn).catch(() => {});
    const s = loadSettings();
    setProviderLabel(PROVIDERS.find((p) => p.id === s.provider)?.label || "Gemini");
  }, []);

  function flash(type, msg) {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 5000);
  }

  function handleFile(file) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      flash("err", "Please drop an image file.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result;
      setImage({ dataUrl, mediaType: file.type, base64: dataUrl.split(",")[1] });
    };
    reader.readAsDataURL(file);
  }

  function onDrop(e) {
    e.preventDefault();
    setDrag(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
    else {
      const dropped = e.dataTransfer.getData("text");
      if (dropped) setText((t) => (t ? t + "\n" + dropped : dropped));
    }
  }

  async function parse() {
    if (!text.trim() && !image) {
      flash("err", "Add an image or some text first.");
      return;
    }
    setLoading(true);
    setEvents([]);
    try {
      const ai = activeAi();
      const res = await fetch("/api/parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          image: image ? { base64: image.base64, mediaType: image.mediaType } : null,
          provider: ai.provider,
          apiKey: ai.apiKey || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Parse failed");
      if (!data.events?.length) flash("err", "No events found. Try adding more detail.");
      else {
        setEvents(data.events);
        flash("ok", `Found ${data.events.length} event(s). Review and add.`);
      }
    } catch (e) {
      flash("err", e.message);
    } finally {
      setLoading(false);
    }
  }

  function updateEvent(i, field, value) {
    setEvents((evts) => evts.map((e, idx) => (idx === i ? { ...e, [field]: value } : e)));
  }

  function removeEvent(i) {
    setEvents((evts) => evts.filter((_, idx) => idx !== i));
  }

  async function addTo(provider) {
    if (!events.length) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/calendar/${provider}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ events }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to add events");
      flash("ok", `Added ${data.added} event(s) to ${provider === "google" ? "Google" : "Outlook"} Calendar.`);
    } catch (e) {
      flash("err", e.message);
    } finally {
      setLoading(false);
    }
  }

  async function downloadIcs() {
    if (!events.length) return;
    const res = await fetch("/api/ics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ events }),
    });
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "events.ics";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="wrap">
      <Nav active="home" />
      <h1 className="page-title">Picture to calendar, in seconds</h1>
      <p className="sub">Drop a screenshot, flyer, or message — or just type. We'll pull out the events and add them to your calendar.</p>

      {toast && <div className={`toast ${toast.type}`}>{toast.msg}</div>}

      <div className="card">
        <div
          className={`drop ${drag ? "drag" : ""}`}
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={onDrop}
          onClick={() => fileRef.current?.click()}
        >
          <strong>Drop an image here</strong> or click to choose a file
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => handleFile(e.target.files?.[0])} />
          {image && <div><img className="thumb" src={image.dataUrl} alt="preview" /></div>}
        </div>

        <textarea
          placeholder="…or paste/type a message, e.g. 'Dentist Tuesday 3pm, then dinner with Sam Fri 7:30 at Luca's'"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />

        <div className="row" style={{ marginTop: 14 }}>
          <button onClick={parse} disabled={loading}>{loading ? "Reading…" : "Find events"}</button>
          {(image || text) && (
            <button className="secondary" onClick={() => { setImage(null); setText(""); setEvents([]); }}>Clear</button>
          )}
          <div className="spacer" />
          <a href="/settings" className="muted" style={{ fontSize: 13 }}>Engine: {providerLabel} →</a>
        </div>
      </div>

      {events.length > 0 && (
        <div className="card">
          <div className="label">Review events</div>
          {events.map((ev, i) => (
            <div className="event" key={i}>
              <div className="row">
                <input
                  type="text"
                  value={ev.title || ""}
                  onChange={(e) => updateEvent(i, "title", e.target.value)}
                  style={{ marginBottom: 8, fontWeight: 600 }}
                />
                <button className="link-btn" onClick={() => removeEvent(i)} title="Remove">✕</button>
              </div>
              <div className="meta">
                <div>🕑 {ev.start || "—"}{ev.end ? ` → ${ev.end}` : ""}{ev.allDay ? "  (all-day)" : ""}</div>
                {ev.location && <div>📍 {ev.location}</div>}
                {ev.attendees?.length > 0 && <div>👥 {ev.attendees.join(", ")}</div>}
                {ev.description && <div>📝 {ev.description}</div>}
              </div>
            </div>
          ))}

          <div className="label" style={{ marginTop: 16 }}>Add to calendar</div>
          <div className="providers">
            {conn.google?.connected ? (
              <button onClick={() => addTo("google")} disabled={loading}>Add to Google</button>
            ) : (
              <a href="/settings"><button className="secondary">Connect Google</button></a>
            )}
            {conn.microsoft?.connected ? (
              <button onClick={() => addTo("microsoft")} disabled={loading}>Add to Outlook</button>
            ) : (
              <a href="/settings"><button className="secondary">Connect Outlook</button></a>
            )}
            <button className="secondary" onClick={downloadIcs}>Download .ics</button>
          </div>
        </div>
      )}

      <p className="muted" style={{ textAlign: "center" }}>
        Free &amp; open source · your data stays between your browser, your AI key, and your calendar.
      </p>
    </div>
  );
}

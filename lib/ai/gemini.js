import { buildSystem, buildUserText, parseEventsJson } from "./prompt";

const MODEL = process.env.GEMINI_MODEL || "gemini-2.0-flash";

// Google Gemini (free tier via Google AI Studio). No SDK — plain REST.
export async function extract({ apiKey, text, image, now }) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${apiKey}`;

  const parts = [];
  if (image?.base64) {
    parts.push({ inlineData: { mimeType: image.mediaType || "image/png", data: image.base64 } });
  }
  parts.push({ text: buildUserText(text) });

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: buildSystem(now) }] },
      contents: [{ role: "user", parts }],
      generationConfig: { temperature: 0, responseMimeType: "application/json" },
    }),
  });

  if (!res.ok) {
    const detail = await res.text();
    if (res.status === 400 && /API key/i.test(detail)) throw new Error("Invalid Gemini API key.");
    if (res.status === 429) throw new Error("Gemini rate limit reached. Add your own free key in Settings.");
    throw new Error("Gemini request failed: " + detail.slice(0, 300));
  }

  const data = await res.json();
  const raw = data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join("") || "";
  return parseEventsJson(raw);
}

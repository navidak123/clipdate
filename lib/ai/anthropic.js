import { buildSystem, buildUserText, parseEventsJson } from "./prompt";

const MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-4-6";

// Anthropic Claude via REST (no SDK dependency).
export async function extract({ apiKey, text, image, now }) {
  const content = [];
  if (image?.base64) {
    content.push({
      type: "image",
      source: { type: "base64", media_type: image.mediaType || "image/png", data: image.base64 },
    });
  }
  content.push({ type: "text", text: buildUserText(text) });

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 1500,
      system: buildSystem(now),
      messages: [{ role: "user", content }],
    }),
  });

  if (!res.ok) {
    const detail = await res.text();
    if (res.status === 401) throw new Error("Invalid Anthropic API key.");
    if (res.status === 429) throw new Error("Anthropic rate limit reached. Try again shortly.");
    throw new Error("Anthropic request failed: " + detail.slice(0, 300));
  }

  const data = await res.json();
  const raw = (data?.content || []).filter((b) => b.type === "text").map((b) => b.text).join("");
  return parseEventsJson(raw);
}

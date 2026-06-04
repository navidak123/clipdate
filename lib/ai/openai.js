import { buildSystem, buildUserText, parseEventsJson } from "./prompt";

const MODEL = process.env.OPENAI_MODEL || "gpt-4o-mini";

// OpenAI (GPT-4o vision) via REST.
export async function extract({ apiKey, text, image, now }) {
  const userContent = [{ type: "text", text: buildUserText(text) }];
  if (image?.base64) {
    userContent.push({
      type: "image_url",
      image_url: { url: `data:${image.mediaType || "image/png"};base64,${image.base64}` },
    });
  }

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: MODEL,
      temperature: 0,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: buildSystem(now) },
        { role: "user", content: userContent },
      ],
    }),
  });

  if (!res.ok) {
    const detail = await res.text();
    if (res.status === 401) throw new Error("Invalid OpenAI API key.");
    if (res.status === 429) throw new Error("OpenAI rate limit reached. Try again shortly.");
    throw new Error("OpenAI request failed: " + detail.slice(0, 300));
  }

  const data = await res.json();
  const raw = data?.choices?.[0]?.message?.content || "";
  return parseEventsJson(raw);
}

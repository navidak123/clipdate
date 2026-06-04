import { extract as gemini } from "./gemini";
import { extract as anthropic } from "./anthropic";
import { extract as openai } from "./openai";

const PROVIDERS = { gemini, anthropic, openai };

export const DEFAULT_PROVIDER = process.env.DEFAULT_PROVIDER || "gemini";

// Server-side fallback keys (the "free hosted" experience).
function serverKey(provider) {
  return {
    gemini: process.env.GEMINI_API_KEY,
    anthropic: process.env.ANTHROPIC_API_KEY,
    openai: process.env.OPENAI_API_KEY,
  }[provider];
}

const LABEL = { gemini: "Gemini", anthropic: "Anthropic", openai: "OpenAI" };

export async function extractEvents({ provider, apiKey, text, image, now }) {
  const p = (provider || DEFAULT_PROVIDER).toLowerCase();
  const fn = PROVIDERS[p];
  if (!fn) throw new Error(`Unknown AI provider: ${provider}`);

  const key = apiKey || serverKey(p);
  if (!key) {
    throw new Error(
      `No ${LABEL[p] || p} API key available. Add your own key in Settings to use this provider.`
    );
  }

  return fn({ apiKey: key, text, image, now: now || new Date() });
}

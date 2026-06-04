// Client-side settings, stored in the browser (no server, no database).

export const PROVIDERS = [
  { id: "gemini", label: "Google Gemini", free: true, hint: "AIza…", url: "https://aistudio.google.com/apikey" },
  { id: "anthropic", label: "Anthropic Claude", hint: "sk-ant-…", url: "https://console.anthropic.com" },
  { id: "openai", label: "OpenAI", hint: "sk-…", url: "https://platform.openai.com/api-keys" },
];

const STORAGE_KEY = "clipdate-settings";

export function loadSettings() {
  if (typeof window === "undefined") return { provider: "gemini", keys: {} };
  try {
    const s = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    return { provider: s.provider || "gemini", keys: s.keys || {} };
  } catch {
    return { provider: "gemini", keys: {} };
  }
}

export function saveSettings(settings) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
}

// What to send with a parse request: the chosen provider and that provider's key (if any).
export function activeAi() {
  const { provider, keys } = loadSettings();
  return { provider, apiKey: keys[provider] || "" };
}

import type { ChatMessage } from "./deepseek";

export interface Settings {
  apiKey: string;
  model: string;
}

const SETTINGS_KEY = "hom:settings";
const CONVO_PREFIX = "hom:convo:";

export const DEFAULT_MODEL = "deepseek-chat";

export const MODELS: { id: string; label: string; hint: string }[] = [
  { id: "deepseek-chat", label: "DeepSeek 通用（快）", hint: "deepseek-chat · 响应快，日常对话首选" },
  { id: "deepseek-reasoner", label: "DeepSeek 推理（强）", hint: "deepseek-reasoner · 思考更深，回答更慢" },
];

export function loadSettings(): Settings {
  if (typeof window === "undefined") return { apiKey: "", model: DEFAULT_MODEL };
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { apiKey: "", model: DEFAULT_MODEL };
    const parsed = JSON.parse(raw) as Partial<Settings>;
    return { apiKey: parsed.apiKey || "", model: parsed.model || DEFAULT_MODEL };
  } catch {
    return { apiKey: "", model: DEFAULT_MODEL };
  }
}

export function saveSettings(s: Settings): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
}

export function loadConversation(personaId: string): ChatMessage[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CONVO_PREFIX + personaId);
    return raw ? (JSON.parse(raw) as ChatMessage[]) : [];
  } catch {
    return [];
  }
}

export function saveConversation(personaId: string, messages: ChatMessage[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(CONVO_PREFIX + personaId, JSON.stringify(messages));
}

export function clearConversation(personaId: string): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(CONVO_PREFIX + personaId);
}

/** Remove all app data (settings + every conversation). */
export function clearAllData(): void {
  if (typeof window === "undefined") return;
  const toRemove: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && (k === SETTINGS_KEY || k.startsWith(CONVO_PREFIX))) toRemove.push(k);
  }
  toRemove.forEach((k) => localStorage.removeItem(k));
}

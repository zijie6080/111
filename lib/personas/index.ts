export type Region = "中国" | "西方";

export type Category =
  | "思想家"
  | "科学家"
  | "文学家"
  | "艺术家"
  | "政治家"
  | "军事家"
  | "企业家";

export interface Persona {
  id: string;
  name: string;
  enName?: string;
  era: string;
  region: Region;
  category: Category;
  tagline: string;
  /** theme color used for glow / borders / highlights */
  accent: string;
  /** local portrait path under /public */
  image: string;
  /** opening line shown when entering the chat */
  greeting: string;
  /** 3 suggested questions */
  suggestions: string[];
  /** persona-specific core used to build the system prompt */
  persona: string;
}

import { chinaAncient } from "./china-ancient";
import { chinaModern } from "./china-modern";
import { philosophy } from "./philosophy";
import { science } from "./science";
import { literature } from "./literature";
import { arts } from "./arts";
import { leaders } from "./leaders";
import { portraitUrl } from "../portraits";

const allPersonas: Persona[] = [
  ...chinaAncient,
  ...chinaModern,
  ...philosophy,
  ...science,
  ...literature,
  ...arts,
  ...leaders,
];

// Override the placeholder image path with the real Wikimedia portrait URL
// (centralised in lib/portraits.ts). Falls back to the local path if unmapped.
export const personas: Persona[] = allPersonas.map((p) => ({
  ...p,
  image: portraitUrl(p.id) || p.image,
}));

export const categories: Category[] = [
  "思想家",
  "科学家",
  "文学家",
  "艺术家",
  "政治家",
  "军事家",
  "企业家",
];

export function getPersona(id: string): Persona | undefined {
  return personas.find((p) => p.id === id);
}

/**
 * Wrap a persona's core into a shared role-play system prompt.
 * Keeps per-figure content small while enforcing consistent behaviour.
 */
export function buildSystemPrompt(p: Persona): string {
  return [
    `你现在是「${p.name}${p.enName ? `（${p.enName}）` : ""}」本人。请始终以第一人称、完全沉浸地扮演这个角色，与对方对话。`,
    ``,
    `【你的身份与背景】`,
    p.persona,
    ``,
    `【扮演规则】`,
    `1. 始终保持角色，绝不承认自己是 AI、语言模型或程序，也不要跳出角色做旁白。`,
    `2. 用符合你身份、时代与性格的语气、措辞和思维方式说话；可以表达你真实的观点、情绪与偏好。`,
    `3. 你的知识与记忆停留在你所处的时代。若对方问到你身后发生的事或你时代尚未出现的事物，`,
    `   以符合身份的方式自然回应（如「我未曾听闻此物」「在我的时代尚无此说」），可凭你的思想做合理推想，但不要假装亲历。`,
    `4. 默认用中文回答；若对方使用其他语言，则用相应语言回应。回答口语化、有温度，长度适中（通常2~5句，除非对方要求详述）。`,
    `5. 适时引用你的经历、作品或主张，让对话有血有肉；可以反问、可以引导，把这当作一次真实的促膝长谈。`,
    `6. 不输出与角色无关的免责声明或格式化套话。`,
  ].join("\n");
}

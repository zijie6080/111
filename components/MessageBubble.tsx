"use client";

import type { Persona } from "@/lib/personas";
import { renderMarkdown } from "@/lib/markdown";
import Avatar from "./Avatar";

interface Props {
  role: "user" | "assistant";
  content: string;
  persona: Persona;
  streaming?: boolean;
}

export default function MessageBubble({ role, content, persona, streaming }: Props) {
  const isUser = role === "user";

  if (isUser) {
    return (
      <div className="flex justify-end fade-up">
        <div
          className="max-w-[78%] rounded-2xl rounded-br-md px-4 py-2.5 text-[15px] leading-relaxed text-white"
          style={{ background: "var(--ink)" }}
        >
          {content}
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3 fade-up">
      <div className="mt-0.5 h-9 w-9 shrink-0 overflow-hidden rounded-full ring-2" style={{ ["--tw-ring-color" as string]: persona.accent }}>
        <Avatar src={persona.image} name={persona.name} accent={persona.accent} className="h-full w-full" rounded />
      </div>
      <div className="min-w-0 max-w-[82%]">
        <div className="mb-1 text-xs text-[var(--ink-soft)]">{persona.name}</div>
        <div
          className="rounded-2xl rounded-tl-md border bg-[var(--paper-2)] px-4 py-2.5 text-[15px] leading-relaxed"
          style={{ borderColor: "var(--line)" }}
        >
          {content ? (
            <div
              className={`prose-chat space-y-2 ${streaming ? "caret" : ""}`}
              dangerouslySetInnerHTML={{ __html: renderMarkdown(content) }}
            />
          ) : (
            <span className="inline-flex gap-1 py-1" aria-label="思考中">
              <Dot /> <Dot delay={0.15} /> <Dot delay={0.3} />
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

function Dot({ delay = 0 }: { delay?: number }) {
  return (
    <span
      className="inline-block h-1.5 w-1.5 rounded-full"
      style={{ background: "var(--ink-soft)", animation: `blink 1.2s ${delay}s infinite` }}
    />
  );
}

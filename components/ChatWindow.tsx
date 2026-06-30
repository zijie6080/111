"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { buildSystemPrompt, type Persona } from "@/lib/personas";
import { streamChat, type ChatMessage } from "@/lib/deepseek";
import { loadConversation, saveConversation, clearConversation, loadSettings } from "@/lib/storage";
import MessageBubble from "./MessageBubble";
import SettingsModal from "./SettingsModal";
import Avatar from "./Avatar";
import TiltCard from "./TiltCard";

export default function ChatWindow({ persona }: { persona: Persona }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState("");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [hasKey, setHasKey] = useState(true);

  const scrollRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const taRef = useRef<HTMLTextAreaElement>(null);

  // hydrate from localStorage
  useEffect(() => {
    setMessages(loadConversation(persona.id));
    setHasKey(!!loadSettings().apiKey);
  }, [persona.id]);

  // persist (skip empty)
  useEffect(() => {
    if (messages.length) saveConversation(persona.id, messages);
  }, [messages, persona.id]);

  // autoscroll
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, streaming]);

  const send = async (text: string) => {
    const content = text.trim();
    if (!content || streaming) return;
    setError("");
    setInput("");

    const settings = loadSettings();
    const history: ChatMessage[] = [...messages, { role: "user", content }];
    setMessages([...history, { role: "assistant", content: "" }]);
    setStreaming(true);

    const payload: ChatMessage[] = [
      { role: "system", content: buildSystemPrompt(persona) },
      ...history,
    ];

    abortRef.current = new AbortController();
    let acc = "";
    await streamChat(
      { apiKey: settings.apiKey, model: settings.model, messages: payload, signal: abortRef.current.signal },
      {
        onToken: (d) => {
          acc += d;
          setMessages((prev) => {
            const next = [...prev];
            next[next.length - 1] = { role: "assistant", content: acc };
            return next;
          });
        },
        onDone: () => setStreaming(false),
        onError: (msg) => {
          setError(msg);
          setStreaming(false);
          // drop the empty assistant placeholder
          setMessages((prev) => {
            const next = [...prev];
            if (next.length && next[next.length - 1].role === "assistant" && !next[next.length - 1].content) {
              next.pop();
            }
            return next;
          });
        },
      }
    );
  };

  const stop = () => {
    abortRef.current?.abort();
    setStreaming(false);
  };

  const regenerate = () => {
    if (streaming) return;
    // find last user message, drop everything after it, resend
    const lastUserIdx = [...messages].map((m) => m.role).lastIndexOf("user");
    if (lastUserIdx < 0) return;
    const lastUser = messages[lastUserIdx].content;
    setMessages(messages.slice(0, lastUserIdx));
    setTimeout(() => send(lastUser), 0);
  };

  const reset = () => {
    if (!confirm(`清空与${persona.name}的全部对话记录？`)) return;
    clearConversation(persona.id);
    setMessages([]);
    setError("");
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send(input);
    }
  };

  const autoGrow = () => {
    const ta = taRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = Math.min(ta.scrollHeight, 160) + "px";
  };

  const empty = messages.length === 0;

  return (
    <div className="relative z-10 mx-auto flex h-[100dvh] max-w-3xl flex-col px-4">
      {/* header */}
      <header className="flex items-center gap-3 border-b py-3" style={{ borderColor: "var(--line)" }}>
        <Link href="/" className="grid h-9 w-9 place-items-center rounded-full border text-[var(--ink-soft)] transition hover:text-[var(--ink)]" style={{ borderColor: "var(--line)" }} aria-label="返回">
          ←
        </Link>
        <div className="h-10 w-10 overflow-hidden rounded-full ring-2" style={{ ["--tw-ring-color" as string]: persona.accent }}>
          <Avatar src={persona.image} name={persona.name} accent={persona.accent} className="h-full w-full" rounded />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h1 className="truncate font-serif text-lg">{persona.name}</h1>
            <span className="hidden truncate text-xs text-[var(--ink-soft)] sm:inline">· {persona.era}</span>
          </div>
          <p className="truncate text-xs text-[var(--ink-soft)]">{persona.tagline}</p>
        </div>
        {messages.length > 0 && (
          <button onClick={reset} className="rounded-full border px-3 py-1.5 text-xs text-[var(--ink-soft)] transition hover:text-[var(--ink)]" style={{ borderColor: "var(--line)" }}>
            清空
          </button>
        )}
        <button onClick={() => setSettingsOpen(true)} className="rounded-full border px-3 py-1.5 text-xs text-[var(--ink-soft)] transition hover:text-[var(--ink)]" style={{ borderColor: "var(--line)" }}>
          设置
        </button>
      </header>

      {/* messages */}
      <div ref={scrollRef} className="scroll-thin flex-1 space-y-5 overflow-y-auto py-6">
        {empty ? (
          <Welcome persona={persona} onPick={send} hasKey={hasKey} onOpenSettings={() => setSettingsOpen(true)} />
        ) : (
          messages.map((m, i) => (
            <MessageBubble
              key={i}
              role={m.role as "user" | "assistant"}
              content={m.content}
              persona={persona}
              streaming={streaming && i === messages.length - 1 && m.role === "assistant"}
            />
          ))
        )}

        {error && (
          <div className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
            <button onClick={() => setSettingsOpen(true)} className="ml-2 underline">去设置</button>
          </div>
        )}

        {!empty && !streaming && messages[messages.length - 1]?.role === "assistant" && (
          <div className="flex justify-center">
            <button onClick={regenerate} className="rounded-full border px-4 py-1.5 text-xs text-[var(--ink-soft)] transition hover:text-[var(--ink)]" style={{ borderColor: "var(--line)" }}>
              ↻ 重新回答
            </button>
          </div>
        )}
      </div>

      {/* composer */}
      <div className="border-t py-3" style={{ borderColor: "var(--line)" }}>
        <div className="flex items-end gap-2 rounded-2xl border bg-[var(--paper-2)] px-3 py-2" style={{ borderColor: "var(--line)" }}>
          <textarea
            ref={taRef}
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              autoGrow();
            }}
            onKeyDown={onKeyDown}
            rows={1}
            placeholder={`对${persona.name}说点什么…（Enter 发送，Shift+Enter 换行）`}
            className="max-h-40 flex-1 resize-none bg-transparent py-1.5 text-[15px] leading-relaxed outline-none placeholder:text-[var(--ink-soft)]"
          />
          {streaming ? (
            <button onClick={stop} className="shrink-0 rounded-xl px-4 py-2 text-sm font-medium text-white" style={{ background: "#a23" }}>
              停止
            </button>
          ) : (
            <button
              onClick={() => send(input)}
              disabled={!input.trim()}
              className="shrink-0 rounded-xl px-4 py-2 text-sm font-medium text-white transition active:scale-95 disabled:opacity-40"
              style={{ background: persona.accent }}
            >
              发送
            </button>
          )}
        </div>
        {!hasKey && (
          <p className="mt-2 text-center text-xs text-[var(--ink-soft)]">
            未配置 API Key，当前为演示模式 ·{" "}
            <button onClick={() => setSettingsOpen(true)} className="underline" style={{ color: "var(--gold)" }}>
              填入你的 DeepSeek Key
            </button>{" "}
            即可真实对话
          </p>
        )}
      </div>

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        onSaved={(s) => setHasKey(!!s.apiKey)}
      />
    </div>
  );
}

function Welcome({
  persona,
  onPick,
  hasKey,
  onOpenSettings,
}: {
  persona: Persona;
  onPick: (q: string) => void;
  hasKey: boolean;
  onOpenSettings: () => void;
}) {
  return (
    <div className="mx-auto max-w-xl py-6 text-center fade-up">
      <TiltCard className="mx-auto mb-5 h-28 w-28 rounded-full" max={14}>
        <div className="h-28 w-28 overflow-hidden rounded-full ring-4" style={{ ["--tw-ring-color" as string]: persona.accent }}>
          <Avatar src={persona.image} name={persona.name} accent={persona.accent} className="h-full w-full" rounded />
        </div>
      </TiltCard>
      <h2 className="font-serif text-2xl">{persona.name}</h2>
      <p className="mt-1 text-xs text-[var(--ink-soft)]">{persona.era} · {persona.category}</p>

      <div
        className="mx-auto mt-5 max-w-md rounded-2xl border bg-[var(--paper-2)] px-5 py-4 text-left text-[15px] leading-relaxed"
        style={{ borderColor: "var(--line)" }}
      >
        “{persona.greeting}”
      </div>

      <div className="mt-6 flex flex-wrap justify-center gap-2">
        {persona.suggestions.map((s) => (
          <button
            key={s}
            onClick={() => onPick(s)}
            className="rounded-full border px-4 py-2 text-sm transition hover:border-[var(--gold)]"
            style={{ borderColor: "var(--line)", color: "var(--ink-soft)" }}
          >
            {s}
          </button>
        ))}
      </div>

      {!hasKey && (
        <p className="mt-6 text-xs text-[var(--ink-soft)]">
          提示：当前为演示模式，
          <button onClick={onOpenSettings} className="underline" style={{ color: "var(--gold)" }}>
            填入 DeepSeek Key
          </button>
          后即可真实交谈。
        </p>
      )}
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { loadSettings, saveSettings, clearAllData, MODELS, type Settings } from "@/lib/storage";

interface Props {
  open: boolean;
  onClose: () => void;
  onSaved?: (s: Settings) => void;
}

export default function SettingsModal({ open, onClose, onSaved }: Props) {
  const [apiKey, setApiKey] = useState("");
  const [model, setModel] = useState(MODELS[0].id);
  const [show, setShow] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (open) {
      const s = loadSettings();
      setApiKey(s.apiKey);
      setModel(s.model);
      setSaved(false);
    }
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    if (open) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const save = () => {
    const s = { apiKey: apiKey.trim(), model };
    saveSettings(s);
    setSaved(true);
    onSaved?.(s);
    setTimeout(onClose, 450);
  };

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center p-4"
      style={{ background: "rgba(20,15,10,.45)", backdropFilter: "blur(4px)" }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border bg-[var(--paper)] p-6 shadow-2xl fade-up"
        style={{ borderColor: "var(--line)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-serif text-xl">设置</h2>
          <button onClick={onClose} className="text-[var(--ink-soft)] hover:text-[var(--ink)]" aria-label="关闭">
            ✕
          </button>
        </div>

        <label className="mb-1.5 block text-sm font-medium">DeepSeek API Key</label>
        <div className="relative">
          <input
            type={show ? "text" : "password"}
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="sk-..."
            className="w-full rounded-lg border bg-[var(--paper-2)] px-3 py-2.5 pr-16 text-sm outline-none focus:border-[var(--gold)]"
            style={{ borderColor: "var(--line)" }}
            autoComplete="off"
            spellCheck={false}
          />
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-[var(--ink-soft)] hover:text-[var(--ink)]"
          >
            {show ? "隐藏" : "显示"}
          </button>
        </div>
        <p className="mt-1.5 text-xs text-[var(--ink-soft)]">
          仅保存在你的浏览器本地，不会上传服务器。前往{" "}
          <a
            href="https://platform.deepseek.com/api_keys"
            target="_blank"
            rel="noreferrer"
            className="underline decoration-dotted underline-offset-2"
            style={{ color: "var(--gold)" }}
          >
            platform.deepseek.com
          </a>{" "}
          获取。
        </p>

        <label className="mb-1.5 mt-4 block text-sm font-medium">模型</label>
        <div className="space-y-2">
          {MODELS.map((m) => (
            <button
              key={m.id}
              onClick={() => setModel(m.id)}
              className="flex w-full items-start gap-3 rounded-lg border px-3 py-2.5 text-left transition"
              style={{
                borderColor: model === m.id ? "var(--gold)" : "var(--line)",
                background: model === m.id ? "color-mix(in oklab, var(--gold) 12%, transparent)" : "transparent",
              }}
            >
              <span
                className="mt-0.5 grid h-4 w-4 place-items-center rounded-full border"
                style={{ borderColor: model === m.id ? "var(--gold)" : "var(--line)" }}
              >
                {model === m.id && <span className="h-2 w-2 rounded-full" style={{ background: "var(--gold)" }} />}
              </span>
              <span>
                <span className="block text-sm font-medium">{m.label}</span>
                <span className="block text-xs text-[var(--ink-soft)]">{m.hint}</span>
              </span>
            </button>
          ))}
        </div>

        <div className="mt-6 flex items-center justify-between">
          <button
            onClick={() => {
              if (confirm("确定要清除所有本地数据吗？包括 API Key 与全部对话记录。")) {
                clearAllData();
                setApiKey("");
                onSaved?.({ apiKey: "", model });
                onClose();
              }
            }}
            className="text-xs text-[var(--ink-soft)] underline-offset-2 hover:text-red-600 hover:underline"
          >
            清除所有数据
          </button>
          <button
            onClick={save}
            className="rounded-lg px-5 py-2.5 text-sm font-medium text-white transition active:scale-95"
            style={{ background: "var(--ink)" }}
          >
            {saved ? "已保存 ✓" : "保存"}
          </button>
        </div>
      </div>
    </div>
  );
}

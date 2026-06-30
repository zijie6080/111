"use client";

import { useEffect, useState } from "react";

export default function ThemeToggle() {
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    const t = (document.documentElement.dataset.theme as "light" | "dark") || "light";
    setTheme(t);
  }, []);

  const toggle = () => {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("hom:theme", next);
    } catch {
      /* ignore */
    }
  };

  return (
    <button
      onClick={toggle}
      aria-label="切换主题"
      className="grid h-9 w-9 place-items-center rounded-full border text-[var(--ink-soft)] transition hover:text-[var(--ink)]"
      style={{ borderColor: "var(--line)" }}
    >
      {theme === "light" ? "☾" : "☀"}
    </button>
  );
}

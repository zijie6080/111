"use client";

import { useMemo, useState } from "react";
import { personas, categories, type Category, type Region } from "@/lib/personas";
import CharacterCard from "@/components/CharacterCard";
import SettingsModal from "@/components/SettingsModal";
import ThemeToggle from "@/components/ThemeToggle";

type Filter = "全部" | Category;
type RegionFilter = "全部" | Region;

export default function Home() {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<Filter>("全部");
  const [region, setRegion] = useState<RegionFilter>("全部");
  const [settingsOpen, setSettingsOpen] = useState(false);

  const list = useMemo(() => {
    const kw = q.trim().toLowerCase();
    return personas.filter((p) => {
      if (cat !== "全部" && p.category !== cat) return false;
      if (region !== "全部" && p.region !== region) return false;
      if (!kw) return true;
      return (
        p.name.toLowerCase().includes(kw) ||
        (p.enName?.toLowerCase().includes(kw) ?? false) ||
        p.tagline.toLowerCase().includes(kw) ||
        p.era.toLowerCase().includes(kw)
      );
    });
  }, [q, cat, region]);

  return (
    <main className="relative z-10 mx-auto max-w-6xl px-5 pb-24">
      {/* top bar */}
      <header className="flex items-center justify-between py-5">
        <div className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-full font-serif text-lg text-white" style={{ background: "var(--ink)" }}>
            星
          </span>
          <span className="font-serif text-lg tracking-wide">群星会客厅</span>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            onClick={() => setSettingsOpen(true)}
            className="rounded-full border px-4 py-2 text-sm text-[var(--ink-soft)] transition hover:text-[var(--ink)]"
            style={{ borderColor: "var(--line)" }}
          >
            设置
          </button>
        </div>
      </header>

      {/* hero */}
      <section className="py-10 text-center sm:py-16">
        <p className="mb-3 text-xs tracking-[0.35em] text-[var(--ink-soft)]">HALL&nbsp;OF&nbsp;MINDS</p>
        <h1 className="font-serif text-4xl leading-tight sm:text-6xl">
          与<span style={{ color: "var(--gold)" }}>历史名人</span>，促膝长谈
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-[15px] leading-relaxed text-[var(--ink-soft)]">
          从孔子到爱因斯坦，从李白到尼采。挑一位你仰慕的人物，
          <br className="hidden sm:block" />
          开始一场跨越时空的对话——由 DeepSeek 驱动。
        </p>

        {/* search */}
        <div className="mx-auto mt-8 flex max-w-md items-center gap-2 rounded-full border bg-[var(--paper-2)] px-4 py-2.5 shadow-sm" style={{ borderColor: "var(--line)" }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="shrink-0 text-[var(--ink-soft)]">
            <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.6" />
            <path d="m20 20-3-3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="搜索名人：孔子、Einstein、诗人……"
            className="w-full bg-transparent text-sm outline-none placeholder:text-[var(--ink-soft)]"
          />
        </div>
      </section>

      {/* filters */}
      <div className="sticky top-0 z-20 -mx-5 mb-8 border-b bg-[color-mix(in_oklab,var(--paper)_88%,transparent)] px-5 py-3 backdrop-blur" style={{ borderColor: "var(--line)" }}>
        <div className="flex flex-wrap items-center gap-2">
          {(["全部", ...categories] as Filter[]).map((c) => (
            <Chip key={c} active={cat === c} onClick={() => setCat(c)}>
              {c}
            </Chip>
          ))}
          <span className="mx-1 hidden h-4 w-px bg-[var(--line)] sm:inline-block" />
          {(["全部", "中国", "西方"] as RegionFilter[]).map((r) => (
            <Chip key={r} active={region === r} onClick={() => setRegion(r)} subtle>
              {r === "全部" ? "全部地区" : r}
            </Chip>
          ))}
        </div>
      </div>

      {/* grid */}
      {list.length === 0 ? (
        <p className="py-20 text-center text-[var(--ink-soft)]">没有找到匹配的人物，换个关键词试试？</p>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
          {list.map((p, i) => (
            <CharacterCard key={p.id} p={p} index={i} />
          ))}
        </div>
      )}

      <footer className="mt-20 border-t pt-8 text-center text-xs text-[var(--ink-soft)]" style={{ borderColor: "var(--line)" }}>
        共 {personas.length} 位名人 · 角色设定由 system 提示词驱动 · 对话经 DeepSeek 生成，仅供娱乐与学习
      </footer>

      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </main>
  );
}

function Chip({
  children,
  active,
  onClick,
  subtle = false,
}: {
  children: React.ReactNode;
  active: boolean;
  onClick: () => void;
  subtle?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className="rounded-full px-3.5 py-1.5 text-[13px] transition"
      style={{
        background: active ? "var(--ink)" : "transparent",
        color: active ? "#fff" : "var(--ink-soft)",
        border: `1px solid ${active ? "var(--ink)" : "var(--line)"}`,
        opacity: subtle && !active ? 0.85 : 1,
      }}
    >
      {children}
    </button>
  );
}

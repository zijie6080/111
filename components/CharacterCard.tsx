"use client";

import Link from "next/link";
import type { Persona } from "@/lib/personas";
import Avatar from "./Avatar";
import TiltCard from "./TiltCard";

export default function CharacterCard({ p, index = 0 }: { p: Persona; index?: number }) {
  return (
    <Link href={`/chat/${p.id}`} className="group block fade-up" style={{ animationDelay: `${Math.min(index * 40, 600)}ms` }}>
      <TiltCard
        className="rounded-2xl"
        style={{ containerType: "inline-size" } as React.CSSProperties}
      >
        <article
          className="relative overflow-hidden rounded-2xl border bg-[var(--paper-2)]"
          style={{
            borderColor: "var(--line)",
            boxShadow: "0 1px 0 rgba(255,255,255,.4) inset, 0 16px 30px -22px rgba(0,0,0,.5)",
          }}
        >
          {/* portrait */}
          <div className="relative aspect-[4/5] overflow-hidden">
            <Avatar
              src={p.image}
              name={p.name}
              accent={p.accent}
              className="h-full w-full transition-transform duration-700 group-hover:scale-[1.06]"
            />
            {/* tint + bottom gradient for legibility */}
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background: `linear-gradient(to top, color-mix(in oklab, ${p.accent} 78%, #000) 0%, transparent 46%)`,
                mixBlendMode: "multiply",
              }}
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />

            {/* category chip */}
            <span
              className="absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-medium tracking-wide text-white backdrop-blur-sm"
              style={{ background: "rgba(0,0,0,.32)", border: "1px solid rgba(255,255,255,.18)" }}
            >
              {p.category}
            </span>

            {/* name block */}
            <div className="absolute inset-x-0 bottom-0 p-4 text-white">
              <h3 className="font-serif text-2xl leading-tight drop-shadow">{p.name}</h3>
              <p className="mt-0.5 text-[12px] text-white/80">{p.era}</p>
            </div>
          </div>

          {/* tagline footer */}
          <div className="flex items-center justify-between gap-2 px-4 py-3">
            <p className="line-clamp-1 text-[13px] text-[var(--ink-soft)]">{p.tagline}</p>
            <span
              className="shrink-0 text-[13px] font-medium transition-transform group-hover:translate-x-0.5"
              style={{ color: p.accent }}
            >
              对话 →
            </span>
          </div>
        </article>
      </TiltCard>
    </Link>
  );
}

"use client";

import { useState } from "react";

interface AvatarProps {
  src: string;
  name: string;
  accent: string;
  /** css size, e.g. "100%" or 56 */
  className?: string;
  rounded?: boolean;
}

/**
 * Real portrait image with a graceful monogram fallback.
 * If the remote image fails (404 / offline), we render an elegant initial
 * on an accent gradient so the layout never breaks.
 */
export default function Avatar({ src, name, accent, className = "", rounded = false }: AvatarProps) {
  const [failed, setFailed] = useState(false);
  const initial = name.trim().charAt(0);

  if (failed || !src) {
    return (
      <div
        className={`flex items-center justify-center select-none ${className}`}
        style={{
          background: `radial-gradient(120% 120% at 30% 20%, ${accent}, color-mix(in oklab, ${accent} 45%, #000) 100%)`,
          borderRadius: rounded ? "9999px" : undefined,
        }}
        aria-hidden
      >
        <span
          className="font-serif text-white/95"
          style={{ fontSize: "clamp(1.4rem, 38cqw, 5rem)", textShadow: "0 2px 8px rgba(0,0,0,.35)" }}
        >
          {initial}
        </span>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={name}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
      style={{ borderRadius: rounded ? "9999px" : undefined }}
    />
  );
}

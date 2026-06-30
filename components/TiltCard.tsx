"use client";

import { useRef, type ReactNode } from "react";

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  /** max tilt in degrees */
  max?: number;
  /** show moving glare highlight */
  glare?: boolean;
  style?: React.CSSProperties;
}

/**
 * Pointer-driven 3D tilt card. Rotates toward the cursor with perspective and an
 * optional moving glare, giving a "holographic" feel without any 3D library.
 * Degrades to a static card when reduced-motion is preferred or on touch.
 */
export default function TiltCard({
  children,
  className = "",
  max = 10,
  glare = true,
  style,
}: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);
  const raf = useRef<number | null>(null);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width; // 0..1
    const py = (e.clientY - rect.top) / rect.height;
    const rx = (0.5 - py) * 2 * max;
    const ry = (px - 0.5) * 2 * max;

    if (raf.current) cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      el.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(
        2
      )}deg) scale(1.02)`;
      if (glareRef.current) {
        glareRef.current.style.background = `radial-gradient(380px circle at ${(px * 100).toFixed(
          0
        )}% ${(py * 100).toFixed(0)}%, rgba(255,255,255,.35), transparent 45%)`;
        glareRef.current.style.opacity = "1";
      }
    });
  };

  const reset = () => {
    const el = ref.current;
    if (!el) return;
    if (raf.current) cancelAnimationFrame(raf.current);
    el.style.transform = "perspective(900px) rotateX(0) rotateY(0) scale(1)";
    if (glareRef.current) glareRef.current.style.opacity = "0";
  };

  return (
    <div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={reset}
      className={`relative will-change-transform ${className}`}
      style={{ transition: "transform .35s cubic-bezier(.22,1,.36,1)", ...style }}
    >
      {children}
      {glare && (
        <div
          ref={glareRef}
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[inherit] mix-blend-soft-light"
          style={{ opacity: 0, transition: "opacity .3s ease" }}
        />
      )}
    </div>
  );
}

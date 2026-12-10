"use client";

/**
 * ScrollReveal.tsx
 * Safe, deliberate scroll-triggered section reveal ("pop-up").
 * - Renders visible by default during SSR and for anything already in the viewport (never leaves pages blank).
 * - Sections below the fold smoothly rise into view as soon as the user scrolls them in.
 */

import React, { useEffect, useRef, useState } from "react";

interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
}

export default function ScrollReveal({
  children,
  className = "",
  delayMs = 0,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const rect = el.getBoundingClientRect();
    // If already in view (or above viewport), keep it visible immediately
    if (rect.top <= window.innerHeight * 0.95) {
      return;
    }

    // Below the fold: arm the pop-up state and reveal as soon as user scrolls it in
    setHidden(true);

    const reveal = () => setHidden(false);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top <= window.innerHeight * 0.95) {
            reveal();
            observer.disconnect();
            break;
          }
        }
      },
      {
        threshold: 0,
        rootMargin: "0px 0px -20px 0px",
      }
    );

    observer.observe(el);

    const onScroll = () => {
      const current = el.getBoundingClientRect();
      if (current.top <= window.innerHeight * 0.95) {
        reveal();
        observer.disconnect();
        window.removeEventListener("scroll", onScroll);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: hidden ? "0ms" : `${delayMs}ms` }}
      className={`transition-all duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform ${
        hidden
          ? "opacity-0 translate-y-12 scale-[0.98]"
          : "opacity-100 translate-y-0 scale-100"
      } ${className}`}
    >
      {children}
    </div>
  );
}

"use client";

/**
 * CustomSelect.tsx
 * Sleek, pure monochrome dropdown replacement for native OS <select>.
 * Pure black (#000000) / pure white (#FFFFFF) with crisp hairline border and zero OS blue highlight.
 */

import React, { useEffect, useRef, useState } from "react";

export interface SelectOption {
  value: string;
  label: string;
}

interface CustomSelectProps {
  id?: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
  capitalize?: boolean;
}

export default function CustomSelect({
  id,
  value,
  options,
  onChange,
  disabled = false,
  placeholder = "Select…",
  className = "",
  capitalize = false,
}: CustomSelectProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => !disabled && setOpen((o) => !o)}
        className={`flex w-full items-center justify-between gap-3 border-b border-black/35 dark:border-white/35 bg-transparent py-2 text-left text-sm text-black dark:text-white transition-colors hover:border-black dark:hover:border-white focus:border-black dark:focus:border-white focus:outline-none disabled:opacity-40 cursor-pointer ${
          capitalize ? "capitalize" : ""
        }`}
      >
        <span className="truncate">{selected ? selected.label : placeholder}</span>
        <svg
          className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.75}
          stroke="currentColor"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
        </svg>
      </button>

      {open && (
        <ul
          role="listbox"
          className="absolute left-0 right-0 z-50 mt-1 max-h-60 overflow-y-auto border border-black/25 dark:border-white/25 bg-white dark:bg-black py-1"
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <li key={opt.value} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between px-3.5 py-2 text-left text-xs transition-colors cursor-pointer ${
                    capitalize ? "capitalize" : ""
                  } ${
                    isSelected
                      ? "bg-black text-white dark:bg-white dark:text-black font-medium"
                      : "text-black dark:text-white hover:bg-black/10 dark:hover:bg-white/15 font-light"
                  }`}
                >
                  <span className="truncate">{opt.label}</span>
                  {isSelected && <span aria-hidden="true">✓</span>}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

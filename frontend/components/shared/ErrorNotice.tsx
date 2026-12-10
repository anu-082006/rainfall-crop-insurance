"use client";

/**
 * ErrorNotice.tsx
 * Editorial borderless monochrome inline notice.
 * Pure black text in light mode, pure white text in dark mode — no boxes or colored backgrounds.
 */

import React from "react";

interface ErrorNoticeProps {
  message: string | null | undefined;
  title?: string;
  variant?: "error" | "warning" | "info";
  className?: string;
}

export default function ErrorNotice({
  message,
  title,
  variant = "error",
  className = "",
}: ErrorNoticeProps) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className={`flex items-start gap-3 border-l-2 border-black dark:border-white pl-4 py-1 text-sm text-black dark:text-white ${className}`}
    >
      <svg
        className="mt-0.5 h-4 w-4 flex-shrink-0 text-black dark:text-white"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={1.75}
        stroke="currentColor"
        aria-hidden="true"
      >
        {variant === "info" ? (
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z"
          />
        ) : (
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
          />
        )}
      </svg>

      <div className="flex-1 min-w-0">
        {title && (
          <p className="mb-0.5 font-medium text-black dark:text-white">{title}</p>
        )}
        <p className="break-words leading-relaxed text-black/75 dark:text-white/75">{message}</p>
      </div>
    </div>
  );
}

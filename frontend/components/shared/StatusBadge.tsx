"use client";

/**
 * StatusBadge.tsx
 * Minimal editorial monochrome status label — no pill boxes, no colored text.
 * Pure black in light mode, pure white in dark mode.
 */

import React from "react";
import { PolicyStatusCode } from "@/lib/contract/policyStatus";

interface StatusBadgeProps {
  code: PolicyStatusCode;
  label: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export default function StatusBadge({
  code,
  label,
  size = "md",
  className = "",
}: StatusBadgeProps) {
  const sizeClasses = {
    sm: "text-[10px]",
    md: "text-xs",
    lg: "text-sm",
  }[size];

  const weightClass =
    code === "ELIGIBLE" || code === "ACTIVE"
      ? "font-semibold text-black dark:text-white"
      : "font-normal text-black/65 dark:text-white/65";

  return (
    <span
      role="status"
      aria-label={`Policy Status: ${label}`}
      className={`inline-flex items-center gap-1.5 uppercase tracking-[0.12em] ${sizeClasses} ${weightClass} ${className}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          code === "ELIGIBLE" || code === "ACTIVE"
            ? "bg-black dark:bg-white"
            : "bg-black/40 dark:bg-white/40"
        }`}
        aria-hidden="true"
      />
      <span>{label}</span>
    </span>
  );
}

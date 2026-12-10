"use client";

/**
 * StartDatePicker.tsx
 * Pure black/white monochrome start date/hour picker with CustomSelect (zero grey fills).
 */

import React, { useId, useMemo } from "react";
import {
  getNextFullHourUnix,
  getNextUtcDayUnix,
  isWholeDayUtc,
  toDateOnlyInput,
  fromDateOnlyInputToUtc,
  formatUtcDateTime,
  validateStartTime,
} from "@/lib/utils/dateHelpers";
import { formatUnixTimestamp } from "@/lib/utils/formatters";
import CustomSelect from "@/components/shared/CustomSelect";

interface StartDatePickerProps {
  isDemo: boolean;
  value: number;
  onChange: (unixSeconds: number) => void;
  aiSuggestedDate?: number;
  disabled?: boolean;
}

export default function StartDatePicker({
  isDemo,
  value,
  onChange,
  aiSuggestedDate,
  disabled = false,
}: StartDatePickerProps) {
  const dateInputId = useId();
  const hourSelectId = useId();

  const minUtcDaySeconds = useMemo(() => getNextUtcDayUnix(), []);
  const minUtcDayString = useMemo(() => toDateOnlyInput(minUtcDaySeconds), [minUtcDaySeconds]);

  const validation = useMemo(() => {
    if (!value) return { isValid: false, error: "Please select a start date." };
    return validateStartTime(value, isDemo);
  }, [value, isDemo]);

  const demoDateUtcString = useMemo(() => {
    return value ? toDateOnlyInput(value) : toDateOnlyInput(getNextFullHourUnix());
  }, [value]);

  const demoHourUtc = useMemo(() => {
    if (!value) return new Date(getNextFullHourUnix() * 1000).getUTCHours();
    return new Date(value * 1000).getUTCHours();
  }, [value]);

  const handleDemoDateOrHourChange = (newDateStr: string, newHourUtc: number) => {
    const parts = newDateStr.split("-").map(Number);
    if (parts.length === 3 && !parts.some(isNaN)) {
      const [year, month, day] = parts;
      const ms = Date.UTC(year, month - 1, day, newHourUtc, 0, 0);
      onChange(Math.floor(ms / 1000));
    }
  };

  const standardDateString = useMemo(() => {
    return value && isWholeDayUtc(value) ? toDateOnlyInput(value) : "";
  }, [value]);

  const handleStandardDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (!val) {
      onChange(0);
      return;
    }
    const unix = fromDateOnlyInputToUtc(val);
    onChange(unix);
  };

  const setNextHour = () => onChange(getNextFullHourUnix());
  const setTomorrowUtc = () => onChange(getNextUtcDayUnix());
  const setNextMondayUtc = () => {
    const d = new Date();
    d.setUTCDate(d.getUTCDate() + ((7 - d.getUTCDay() + 1) % 7 || 7));
    const mondayUtc = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 0, 0, 0);
    onChange(Math.floor(mondayUtc / 1000));
  };
  const applyAiSuggestion = () => {
    if (aiSuggestedDate) onChange(aiSuggestedDate);
  };

  const isAiSuggestionApplied = aiSuggestedDate && value === aiSuggestedDate;

  return (
    <div className="space-y-5 text-black dark:text-white">
      {/* AI Pre-fill Notification (M3-E08) */}
      {aiSuggestedDate && (
        <div className="flex items-center justify-between border border-black/20 dark:border-white/25 bg-white dark:bg-black px-4 py-3 text-xs">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-1.5 w-1.5 rounded-full bg-black dark:bg-white" />
            <span>
              <strong className="font-medium">AI Suggested Start:</strong>{" "}
              <span className="tabular-nums">{formatUtcDateTime(aiSuggestedDate)}</span>
            </span>
          </div>
          {!isAiSuggestionApplied && (
            <button
              type="button"
              onClick={applyAiSuggestion}
              disabled={disabled}
              className="text-xs font-medium underline underline-offset-4 hover:opacity-75 focus:outline-none transition-opacity cursor-pointer"
            >
              Apply AI Date
            </button>
          )}
        </div>
      )}

      {/* Mode 1: Option 0 (2-Hour Demo Option: Full Hour Alignment) */}
      {isDemo ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <label htmlFor={dateInputId} className="block text-[11px] uppercase tracking-[0.14em] text-black/65 dark:text-white/65">
                Start Date (UTC) *
              </label>
              <input
                id={dateInputId}
                type="date"
                disabled={disabled}
                value={demoDateUtcString}
                min={toDateOnlyInput(Math.floor(Date.now() / 1000))}
                onChange={(e) => handleDemoDateOrHourChange(e.target.value, demoHourUtc)}
                className="mt-2 block w-full border-b border-black/35 dark:border-white/35 bg-transparent px-0 py-2 text-sm tabular-nums text-black dark:text-white focus:outline-none focus:border-black dark:focus:border-white disabled:opacity-40"
              />
            </div>

            <div>
              <label htmlFor={hourSelectId} className="block text-[11px] uppercase tracking-[0.14em] text-black/65 dark:text-white/65">
                Start Hour (UTC, Full Hour) *
              </label>
              <CustomSelect
                id={hourSelectId}
                disabled={disabled}
                value={String(demoHourUtc)}
                onChange={(val) => handleDemoDateOrHourChange(demoDateUtcString, Number(val))}
                className="mt-2"
                options={Array.from({ length: 24 }, (_, i) => ({
                  value: String(i),
                  label: `${String(i).padStart(2, "0")}:00:00 UTC`,
                }))}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-1 text-xs">
            <span className="text-black/55 dark:text-white/55">Quick presets:</span>
            <button
              type="button"
              disabled={disabled}
              onClick={setNextHour}
              className="border-b border-black/35 dark:border-white/35 pb-0.5 text-black dark:text-white hover:border-black dark:hover:border-white transition-colors disabled:opacity-40 cursor-pointer"
            >
              Next Full Hour
            </button>
            <button
              type="button"
              disabled={disabled}
              onClick={() => onChange(getNextFullHourUnix() + 3600 * 2)}
              className="border-b border-black/35 dark:border-white/35 pb-0.5 text-black dark:text-white hover:border-black dark:hover:border-white transition-colors disabled:opacity-40 cursor-pointer"
            >
              +2 Hours
            </button>
          </div>

          <p className="text-xs text-black/60 dark:text-white/60 leading-relaxed">
            <strong className="font-medium text-black dark:text-white">Full-Hour Rule:</strong> Demo policy start time is locked to exact full hours (:00:00) per contract specifications.
          </p>
        </div>
      ) : (
        /* Mode 2: Options 1–12 (Standard Seasonal Policies: Whole Day UTC Alignment) */
        <div className="space-y-4">
          <div>
            <label htmlFor={dateInputId} className="block text-[11px] uppercase tracking-[0.14em] text-black/65 dark:text-white/65">
              Coverage Start Date (00:00:00 UTC) *
            </label>
            <input
              id={dateInputId}
              type="date"
              disabled={disabled}
              min={minUtcDayString}
              value={standardDateString}
              onChange={handleStandardDateChange}
              className="mt-2 block w-full border-b border-black/35 dark:border-white/35 bg-transparent px-0 py-2 text-sm tabular-nums text-black dark:text-white focus:outline-none focus:border-black dark:focus:border-white disabled:opacity-40"
            />
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-1 text-xs">
            <span className="text-black/55 dark:text-white/55">Quick presets:</span>
            <button
              type="button"
              disabled={disabled}
              onClick={setTomorrowUtc}
              className="border-b border-black/35 dark:border-white/35 pb-0.5 text-black dark:text-white hover:border-black dark:hover:border-white transition-colors disabled:opacity-40 cursor-pointer"
            >
              Tomorrow (00:00 UTC)
            </button>
            <button
              type="button"
              disabled={disabled}
              onClick={setNextMondayUtc}
              className="border-b border-black/35 dark:border-white/35 pb-0.5 text-black dark:text-white hover:border-black dark:hover:border-white transition-colors disabled:opacity-40 cursor-pointer"
            >
              Next Monday (00:00 UTC)
            </button>
          </div>

          <p className="text-xs text-black/60 dark:text-white/60 leading-relaxed">
            <strong className="font-medium text-black dark:text-white">Whole-Day Rule:</strong> Standard crop insurance policies start at 00:00:00 UTC on the selected day.
          </p>
        </div>
      )}

      {/* Selected Time Display & Verification (crisp monochrome border, zero grey fill) */}
      {value > 0 && (
        <div className="border border-black/20 dark:border-white/25 bg-white dark:bg-black p-4 text-xs text-black dark:text-white">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="text-black/60 dark:text-white/60">Selected Start:</span>{" "}
              <span className="font-medium tabular-nums text-black dark:text-white">{formatUtcDateTime(value)}</span>
            </div>
            <div className="text-black/55 dark:text-white/55 tabular-nums text-[11px]">
              (Local: {formatUnixTimestamp(value)})
            </div>
          </div>
          {!validation.isValid && validation.error && (
            <p className="mt-2 font-medium text-black dark:text-white">{validation.error}</p>
          )}
        </div>
      )}
    </div>
  );
}

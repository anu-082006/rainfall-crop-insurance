"use client";

/**
 * ProfileForm.tsx
 *
 * Farmer Profile form component implementing M3-PR01 to M3-PR04:
 * - Farm location coordinates (latitude and longitude)
 * - Supported crop selection dropdown
 * - Sowing date picker
 * - Browser localStorage persistence keyed strictly to wallet address
 * - Live field validation
 * - Clear explanation that profile data feeds AI only, not contract terms
 *
 * Upgraded to InsurTech Bento Grid dark theme with Geist typography and glowing accents.
 */

import React, { useEffect, useState } from "react";
import { useWallet } from "@/lib/wallet/walletContext";
import {
  clearProfile,
  FarmerProfile,
  loadProfile,
  saveProfile,
  validateProfile,
} from "@/lib/profile/profileStorage";
import { SUPPORTED_CROPS, SupportedCrop } from "@/lib/utils/constants";

const PRESET_LOCATIONS = [
  { name: "Anantapur, AP (Groundnut belt)", lat: 14.6819, lng: 77.6006 },
  { name: "Bengaluru, KA", lat: 12.9716, lng: 77.5946 },
  { name: "Guntur, AP (Cotton / Chilli)", lat: 16.3067, lng: 80.4365 },
  { name: "Hyderabad, TS", lat: 17.385, lng: 78.4867 },
];

export default function ProfileForm() {
  const { address, status, connect } = useWallet();

  const [profile, setProfile] = useState<FarmerProfile | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  // Form fields
  const [latInput, setLatInput] = useState<string>("");
  const [lngInput, setLngInput] = useState<string>("");
  const [cropInput, setCropInput] = useState<string>("groundnut");
  const [sowingDateInput, setSowingDateInput] = useState<string>("");

  // Feedback states
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [statusMessage, setStatusMessage] = useState<{
    text: string;
    variant: "success" | "error";
  } | null>(null);

  // Load profile whenever connected address changes
  useEffect(() => {
    if (address) {
      const existing = loadProfile(address);
      setProfile(existing);
      if (existing) {
        setLatInput(existing.latitude.toString());
        setLngInput(existing.longitude.toString());
        setCropInput(existing.crop);
        setSowingDateInput(existing.sowingDate);
        setIsEditing(false);
      } else {
        // Default values for new profile
        setLatInput("14.6819");
        setLngInput("77.6006");
        setCropInput("groundnut");
        const today = new Date().toISOString().split("T")[0];
        setSowingDateInput(today);
        setIsEditing(true);
      }
      setStatusMessage(null);
      setFieldErrors({});
    } else {
      setProfile(null);
      setIsEditing(false);
    }
  }, [address]);

  // Handle Save
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!address) return;

    setStatusMessage(null);

    const validation = validateProfile({
      latitude: latInput,
      longitude: lngInput,
      crop: cropInput,
      sowingDate: sowingDateInput,
    });

    if (!validation.valid) {
      setFieldErrors(validation.errors as Record<string, string>);
      return;
    }

    setFieldErrors({});

    try {
      const saved = saveProfile(address, {
        latitude: parseFloat(latInput),
        longitude: parseFloat(lngInput),
        crop: cropInput as SupportedCrop,
        sowingDate: sowingDateInput,
      });

      setProfile(saved);
      setIsEditing(false);
      setStatusMessage({
        text: "Farmer profile saved successfully! Profile data will be used to calibrate your AI recommendations.",
        variant: "success",
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to save profile.";
      setStatusMessage({ text: msg, variant: "error" });
    }
  };

  // Handle Clear
  const handleClear = () => {
    if (!address) return;
    if (window.confirm("Are you sure you want to clear your saved farmer profile?")) {
      clearProfile(address);
      setProfile(null);
      setLatInput("");
      setLngInput("");
      setCropInput("groundnut");
      setSowingDateInput("");
      setIsEditing(true);
      setStatusMessage({
        text: "Profile data cleared from local browser storage.",
        variant: "success",
      });
    }
  };

  // Wallet Guard
  if (status !== "connected" || !address) {
    return (
      <div className="py-12 text-center text-black dark:text-white">
        <div className="mx-auto mb-4 flex items-center justify-center text-black dark:text-white">
          <svg className="h-9 w-9" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
          </svg>
        </div>
        <h2 className="text-2xl font-extralight text-black dark:text-white">Connect Wallet to Manage Profile</h2>
        <p className="mt-2 text-sm text-black/65 dark:text-white/65 max-w-md mx-auto">
          Your farmer profile is stored securely in your local browser and keyed specifically to your MetaMask account address.
        </p>
        <button
          onClick={connect}
          className="mt-6 bg-black dark:bg-white hover:opacity-85 px-6 py-3 text-xs font-medium text-white dark:text-black transition-opacity cursor-pointer"
        >
          Connect MetaMask Wallet
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8 text-black dark:text-white">
      {/* ── M3-PR04: Architectural Notice (borderless editorial callout) ── */}
      <div className="border-l-2 border-black/30 dark:border-white/30 pl-4 text-xs sm:text-sm text-black/70 dark:text-white/70">
        <p className="font-medium text-black dark:text-white">Off-Chain Profile &amp; AI Scope</p>
        <p className="mt-1 leading-relaxed">
          Your profile data is stored entirely in local browser storage and is never uploaded to a centralized database.
          This information feeds the <strong className="font-medium text-black dark:text-white">AI recommendation service</strong> only. The policy coordinates
          recorded on-chain for oracle verification are chosen when you submit your enrollment.
        </p>
      </div>

      {/* ── Status Feedback Banner ─────────────────────────────────── */}
      {statusMessage && (
        <div className="border-l-2 border-black dark:border-white pl-4 py-1 text-sm text-black dark:text-white">
          {statusMessage.text}
        </div>
      )}

      {/* ── View Mode: Active Profile Summary ──────────────────────── */}
      {profile && !isEditing ? (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between pb-4 border-b border-black/15 dark:border-white/15 gap-4">
            <div>
              <p className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.12em] text-black dark:text-white">
                <span className="h-1.5 w-1.5 rounded-full bg-black dark:bg-white" />
                <span>Active Profile Saved</span>
              </p>
              <p className="mt-1 text-xs text-black/60 dark:text-white/60 tabular-nums">
                Keyed to wallet: <span className="text-black dark:text-white font-medium">{profile.walletAddress}</span>
              </p>
            </div>
            <div className="flex items-center gap-6 text-xs">
              <button
                onClick={() => setIsEditing(true)}
                className="border-b border-black/40 dark:border-white/40 pb-0.5 font-medium text-black dark:text-white hover:border-black dark:hover:border-white transition-colors cursor-pointer"
              >
                Edit Profile
              </button>
              <button
                onClick={handleClear}
                className="text-black/60 dark:text-white/60 hover:text-black dark:hover:text-white transition-colors cursor-pointer"
              >
                Clear Profile
              </button>
            </div>
          </div>

          <div className="grid gap-6 pt-2 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.12em] text-black/55 dark:text-white/55">Crop Type</p>
              <p className="mt-1 text-xl font-light capitalize text-black dark:text-white">{profile.crop}</p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-[0.12em] text-black/55 dark:text-white/55">Sowing Date</p>
              <p className="mt-1 text-xl font-light tabular-nums text-black dark:text-white">{profile.sowingDate}</p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-[0.12em] text-black/55 dark:text-white/55">Latitude</p>
              <p className="mt-1 text-xl font-light tabular-nums text-black dark:text-white">{profile.latitude.toFixed(4)}° N</p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-[0.12em] text-black/55 dark:text-white/55">Longitude</p>
              <p className="mt-1 text-xl font-light tabular-nums text-black dark:text-white">{profile.longitude.toFixed(4)}° E</p>
            </div>
          </div>
        </div>
      ) : (
        /* ── Edit / Create Form (borderless, bottom-underlined inputs) ── */
        <form onSubmit={handleSave} className="space-y-8">
          <div className="flex items-center justify-between pb-4 border-b border-black/15 dark:border-white/15">
            <h2 className="text-2xl font-extralight text-black dark:text-white">
              {profile ? "Edit Farmer Profile" : "Create Farmer Profile"}
            </h2>
            {profile && (
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="text-xs text-black/60 dark:text-white/60 hover:text-black dark:hover:text-white cursor-pointer"
              >
                Cancel
              </button>
            )}
          </div>

          {/* Quick presets */}
          <div>
            <label className="block text-[11px] uppercase tracking-[0.14em] text-black/55 dark:text-white/55 mb-3">
              Quick Presets (Coordinates for Demo)
            </label>
            <div className="flex flex-wrap gap-x-5 gap-y-2">
              {PRESET_LOCATIONS.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => {
                    setLatInput(preset.lat.toString());
                    setLngInput(preset.lng.toString());
                  }}
                  className="border-b border-black/25 dark:border-white/25 pb-0.5 text-xs text-black/75 dark:text-white/75 hover:border-black dark:hover:border-white hover:text-black dark:hover:text-white transition-colors cursor-pointer"
                >
                  {preset.name}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-8 sm:grid-cols-2">
            {/* Latitude */}
            <div>
              <label htmlFor="latitude" className="block text-[11px] uppercase tracking-[0.14em] text-black/70 dark:text-white/70">
                Farm Latitude (degrees) *
              </label>
              <input
                id="latitude"
                type="number"
                step="any"
                value={latInput}
                onChange={(e) => setLatInput(e.target.value)}
                placeholder="e.g. 14.6819"
                className="mt-2 w-full border-b border-black/30 dark:border-white/30 bg-transparent px-0 py-2 text-sm tabular-nums text-black dark:text-white outline-none focus:border-black dark:focus:border-white transition-colors"
              />
              {fieldErrors.latitude && (
                <p className="mt-1.5 text-xs text-black dark:text-white font-medium">{fieldErrors.latitude}</p>
              )}
              <p className="mt-1 text-[11px] text-black/50 dark:text-white/50">Valid range: -90.0 to +90.0</p>
            </div>

            {/* Longitude */}
            <div>
              <label htmlFor="longitude" className="block text-[11px] uppercase tracking-[0.14em] text-black/70 dark:text-white/70">
                Farm Longitude (degrees) *
              </label>
              <input
                id="longitude"
                type="number"
                step="any"
                value={lngInput}
                onChange={(e) => setLngInput(e.target.value)}
                placeholder="e.g. 77.6006"
                className="mt-2 w-full border-b border-black/30 dark:border-white/30 bg-transparent px-0 py-2 text-sm tabular-nums text-black dark:text-white outline-none focus:border-black dark:focus:border-white transition-colors"
              />
              {fieldErrors.longitude && (
                <p className="mt-1.5 text-xs text-black dark:text-white font-medium">{fieldErrors.longitude}</p>
              )}
              <p className="mt-1 text-[11px] text-black/50 dark:text-white/50">Valid range: -180.0 to +180.0</p>
            </div>

            {/* Crop selection */}
            <div>
              <label htmlFor="crop" className="block text-[11px] uppercase tracking-[0.14em] text-black/70 dark:text-white/70">
                Crop Type *
              </label>
              <select
                id="crop"
                value={cropInput}
                onChange={(e) => setCropInput(e.target.value)}
                className="mt-2 w-full border-b border-black/30 dark:border-white/30 bg-transparent px-0 py-2 text-sm capitalize text-black dark:text-white outline-none focus:border-black dark:focus:border-white transition-colors cursor-pointer"
              >
                {SUPPORTED_CROPS.map((c) => (
                  <option key={c} value={c} className="bg-white dark:bg-black text-black dark:text-white capitalize">
                    {c}
                  </option>
                ))}
              </select>
              {fieldErrors.crop && (
                <p className="mt-1.5 text-xs text-black dark:text-white font-medium">{fieldErrors.crop}</p>
              )}
              <p className="mt-1 text-[11px] text-black/50 dark:text-white/50">Currently supported agricultural crops</p>
            </div>

            {/* Sowing Date */}
            <div>
              <label htmlFor="sowingDate" className="block text-[11px] uppercase tracking-[0.14em] text-black/70 dark:text-white/70">
                Sowing Date *
              </label>
              <input
                id="sowingDate"
                type="date"
                value={sowingDateInput}
                onChange={(e) => setSowingDateInput(e.target.value)}
                className="mt-2 w-full border-b border-black/30 dark:border-white/30 bg-transparent px-0 py-2 text-sm tabular-nums text-black dark:text-white outline-none focus:border-black dark:focus:border-white transition-colors"
              />
              {fieldErrors.sowingDate && (
                <p className="mt-1.5 text-xs text-black dark:text-white font-medium">{fieldErrors.sowingDate}</p>
              )}
              <p className="mt-1 text-[11px] text-black/50 dark:text-white/50">Date seeds were or will be planted</p>
            </div>
          </div>

          <div className="flex items-center justify-end gap-6 pt-6 border-t border-black/15 dark:border-white/15">
            {profile && (
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="text-xs text-black/60 dark:text-white/60 hover:text-black dark:hover:text-white transition-colors cursor-pointer"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              className="bg-black dark:bg-white hover:opacity-85 px-6 py-3 text-xs font-medium text-white dark:text-black transition-opacity cursor-pointer"
            >
              Save Profile
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import { Check, Palette, RotateCcw, X } from "lucide-react";

interface ColorPaletteCircleProps {
  value?: string | null;
  onChange: (hex: string | null) => void;
  size?: "sm" | "md";
  align?: "left" | "right";
  title?: string;
}

const PALETTE_SWATCHES = [
  { label: "White", hex: "#FFFFFF" },
  { label: "Warm Cream", hex: "#FAFAF8" },
  { label: "Cool Gray", hex: "#F1F5F9" },
  { label: "Silver", hex: "#E2E8F0" },
  { label: "Slate", hex: "#475569" },
  { label: "Charcoal", hex: "#1E2125" },
  { label: "Obsidian", hex: "#0F172A" },
  { label: "Jet Black", hex: "#000000" },
  { label: "Deep Navy", hex: "#0A2540" },
  { label: "Ocean Blue", hex: "#0B4EA2" },
  { label: "Cobalt", hex: "#2563EB" },
  { label: "Sky", hex: "#0284C7" },
  { label: "Teal", hex: "#0D9488" },
  { label: "Emerald", hex: "#065F46" },
  { label: "Crimson", hex: "#991B1B" },
  { label: "Royal Purple", hex: "#6D28D9" },
];

const isHexDark = (hex: string): boolean => {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum < 0.55;
};

export const ColorPaletteCircle: React.FC<ColorPaletteCircleProps> = ({
  value,
  onChange,
  size = "md",
  align = "right",
  title = "Open color palette",
}) => {
  const [open, setOpen] = useState(false);
  const [hexDraft, setHexDraft] = useState(value || "#1E2125");

  useEffect(() => {
    setHexDraft(value || "#1E2125");
  }, [value]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const outerSize = size === "sm" ? "w-6 h-6" : "w-7 h-7";
  const innerSize = size === "sm" ? "w-3 h-3" : "w-3.5 h-3.5";

  const handleHexInput = (raw: string) => {
    setHexDraft(raw);
    const normalized = raw.startsWith("#") ? raw : `#${raw}`;
    if (/^#[0-9A-Fa-f]{6}$/.test(normalized)) {
      onChange(normalized.toUpperCase());
    }
  };

  return (
    <div className="relative inline-flex items-center">
      {/* Rainbow Color-Wheel Trigger Circle */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        title={title}
        aria-label={title}
        aria-expanded={open}
        style={{
          background:
            "conic-gradient(from 0deg, #EF4444, #F59E0B, #EAB308, #22C55E, #06B6D4, #3B82F6, #8B5CF6, #EC4899, #EF4444)",
        }}
        className={`${outerSize} rounded-full p-[2.5px] flex items-center justify-center shadow-2xs transition-transform hover:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-[#4468E8]/40 ${
          open || value ? "ring-2 ring-[#4468E8]/50" : "ring-1 ring-black/10"
        }`}
      >
        <span
          className="w-full h-full rounded-full bg-white flex items-center justify-center p-[2px]"
        >
          <span
            className={`${innerSize} rounded-full border border-slate-200 transition-colors`}
            style={{
              backgroundColor: value || "#FFFFFF",
              backgroundImage: !value
                ? "linear-gradient(135deg, #F8FAFC 45%, #CBD5E1 45%, #CBD5E1 55%, #F8FAFC 55%)"
                : undefined,
            }}
          />
        </span>
      </button>

      {open && (
        <>
          {/* Click-away backdrop */}
          <div
            className="fixed inset-0 z-40 bg-black/20 sm:bg-transparent"
            onClick={() => setOpen(false)}
          />

          {/* Palette Popover (safe bottom floating card on mobile, anchored popover on desktop) */}
          <div
            role="dialog"
            aria-label="Choose logo background color"
            className={`fixed inset-x-4 bottom-20 z-50 sm:inset-auto sm:top-full sm:mt-2 sm:w-[272px] ${
              align === "left" ? "sm:left-0" : "sm:right-0"
            } bg-white rounded-2xl border border-[#E8E8E5] shadow-xl p-3.5 space-y-3 animate-in fade-in zoom-in-95 duration-150`}
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#F0F0EE]">
              <div className="flex items-center gap-1.5">
                <Palette className="w-3.5 h-3.5 text-[#4468E8]" />
                <span className="text-xs font-semibold text-[#202124]">
                  Color Palette
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onChange(null);
                    setOpen(false);
                  }}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold border transition-colors ${
                    !value
                      ? "bg-[#4468E8] text-white border-[#4468E8]"
                      : "bg-[#FAFAF8] text-[#5F6368] border-[#E8E8E5] hover:bg-slate-100"
                  }`}
                >
                  <RotateCcw className="w-2.5 h-2.5" />
                  <span>Auto</span>
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close color palette"
                  className="p-1 rounded-md text-[#70757A] hover:bg-[#F5F5F3]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Circular Color Swatches */}
            <div className="grid grid-cols-8 gap-2 justify-items-center">
              {PALETTE_SWATCHES.map((swatch) => {
                const selected = value?.toUpperCase() === swatch.hex.toUpperCase();
                return (
                  <button
                    key={swatch.hex}
                    type="button"
                    title={swatch.label}
                    aria-label={`Select ${swatch.label}`}
                    onClick={() => {
                      onChange(swatch.hex);
                      setOpen(false);
                    }}
                    style={{ backgroundColor: swatch.hex }}
                    className={`w-6 h-6 rounded-full border flex items-center justify-center transition-transform hover:scale-110 active:scale-95 ${
                      selected
                        ? "border-[#4468E8] ring-2 ring-[#4468E8]/35 scale-110"
                        : "border-slate-300"
                    }`}
                  >
                    {selected && (
                      <Check
                        className={`w-3 h-3 ${
                          isHexDark(swatch.hex) ? "text-white" : "text-[#202124]"
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Custom Full-Spectrum Color Wheel + Hex Input */}
            <div className="pt-2 border-t border-[#F0F0EE] flex items-center justify-between gap-2">
              <label
                className="relative inline-flex items-center gap-2 cursor-pointer group"
                title="Open full color spectrum wheel"
              >
                <span
                  style={{
                    background:
                      "conic-gradient(from 0deg, #EF4444, #F59E0B, #EAB308, #22C55E, #06B6D4, #3B82F6, #8B5CF6, #EC4899, #EF4444)",
                  }}
                  className="w-7 h-7 rounded-full p-[2px] flex items-center justify-center shadow-2xs ring-1 ring-black/10 group-hover:scale-105 transition-transform shrink-0"
                >
                  <span className="w-full h-full rounded-full bg-white flex items-center justify-center">
                    <span
                      className="w-4 h-4 rounded-full border border-slate-200"
                      style={{ backgroundColor: value || "#1E2125" }}
                    />
                  </span>
                </span>
                <span className="text-[11px] font-medium text-[#202124] group-hover:text-[#4468E8] whitespace-nowrap">
                  Color Wheel
                </span>
                <input
                  type="color"
                  aria-label="Pick custom color from spectrum wheel"
                  value={value || "#1E2125"}
                  onChange={(e) => {
                    const next = e.target.value.toUpperCase();
                    setHexDraft(next);
                    onChange(next);
                  }}
                  className="sr-only"
                />
              </label>

              <input
                type="text"
                aria-label="Hex color code"
                value={hexDraft}
                onChange={(e) => handleHexInput(e.target.value)}
                placeholder="#1E2125"
                maxLength={7}
                className="w-24 px-2.5 py-1 text-[11px] font-mono uppercase rounded-lg border border-[#E8E8E5] bg-[#FAFAF8] text-[#202124] focus:outline-none focus:ring-1 focus:ring-[#4468E8]"
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
};

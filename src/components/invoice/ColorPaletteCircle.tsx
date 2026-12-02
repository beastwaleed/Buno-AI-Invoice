"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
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

const hslToRgb = (h: number, s: number, l: number): [number, number, number] => {
  const sNorm = s / 100;
  const lNorm = l / 100;
  const c = (1 - Math.abs(2 * lNorm - 1)) * sNorm;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = lNorm - c / 2;
  let r = 0, g = 0, b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return [
    Math.round((r + m) * 255),
    Math.round((g + m) * 255),
    Math.round((b + m) * 255),
  ];
};

const rgbToHex = (r: number, g: number, b: number): string => {
  const toHex = (v: number) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
};

const WHEEL_SIZE = 152;

export const ColorPaletteCircle: React.FC<ColorPaletteCircleProps> = ({
  value,
  onChange,
  size = "md",
  align = "right",
  title = "Open color palette",
}) => {
  const [open, setOpen] = useState(false);
  const [hexDraft, setHexDraft] = useState(value || "#1E2125");
  const [wheelCursor, setWheelCursor] = useState<{ x: number; y: number } | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDraggingRef = useRef(false);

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

  // Draw radial color wheel (white center -> vivid mid ring -> rich dark outer rim)
  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    const img = ctx.createImageData(WHEEL_SIZE, WHEEL_SIZE);
    const data = img.data;
    const center = WHEEL_SIZE / 2;
    const radius = center - 1;

    for (let y = 0; y < WHEEL_SIZE; y++) {
      for (let x = 0; x < WHEEL_SIZE; x++) {
        const dx = x - center;
        const dy = y - center;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const idx = (y * WHEEL_SIZE + x) * 4;

        if (dist > radius) {
          data[idx + 3] = 0;
          continue;
        }

        const normR = dist / radius;
        let angle = (Math.atan2(dy, dx) * 180) / Math.PI;
        if (angle < 0) angle += 360;

        // Smooth radial map: center white (L=100) -> mid vivid (L=50, S=100) -> outer deep shade (L=14, S=90)
        let sat = 100;
        let light = 50;
        if (normR < 0.56) {
          const t = normR / 0.56;
          sat = t * 100;
          light = 100 - t * 50;
        } else {
          const t = (normR - 0.56) / 0.44;
          sat = 100 - t * 12;
          light = 50 - t * 36;
        }

        const [r, g, b] = hslToRgb(angle, sat, light);
        data[idx] = r;
        data[idx + 1] = g;
        data[idx + 2] = b;
        data[idx + 3] = 255;
      }
    }

    ctx.putImageData(img, 0, 0);
  }, [open]);

  const pickColorAtClientPos = useCallback(
    (clientX: number, clientY: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;

      const rect = canvas.getBoundingClientRect();
      const center = WHEEL_SIZE / 2;
      const radius = center - 2;
      let px = ((clientX - rect.left) / rect.width) * WHEEL_SIZE;
      let py = ((clientY - rect.top) / rect.height) * WHEEL_SIZE;

      // Clamp within circular wheel radius
      const dx = px - center;
      const dy = py - center;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > radius) {
        px = center + (dx / dist) * radius;
        py = center + (dy / dist) * radius;
      }

      const ix = Math.max(0, Math.min(WHEEL_SIZE - 1, Math.round(px)));
      const iy = Math.max(0, Math.min(WHEEL_SIZE - 1, Math.round(py)));
      const pixel = ctx.getImageData(ix, iy, 1, 1).data;
      if (pixel[3] === 0) return;

      const hex = rgbToHex(pixel[0], pixel[1], pixel[2]);
      setWheelCursor({ x: (px / WHEEL_SIZE) * 100, y: (py / WHEEL_SIZE) * 100 });
      setHexDraft(hex);
      onChange(hex);
    },
    [onChange]
  );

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
        <span className="w-full h-full rounded-full bg-white flex items-center justify-center p-[2px]">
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
            className="fixed inset-0 z-[60] bg-black/25 sm:bg-transparent"
            onClick={() => setOpen(false)}
          />

          {/* Palette Dialog (pure custom circle wheel + swatches, zero native HSV bars) */}
          <div
            role="dialog"
            aria-label="Choose logo background color"
            className={`fixed inset-x-4 bottom-20 z-[61] sm:inset-auto sm:top-full sm:mt-2 sm:w-[288px] ${
              align === "left" ? "sm:left-0" : "sm:right-0"
            } bg-white rounded-2xl border border-[#E8E8E5] shadow-2xl p-4 space-y-3.5 animate-in fade-in zoom-in-95 duration-150`}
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
                    setWheelCursor(null);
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

            {/* Curated Quick Circular Swatches */}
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
                      setHexDraft(swatch.hex);
                      setWheelCursor(null);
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

            {/* Interactive Touch/Mouse Circular Color Wheel (No 3-bar native picker) */}
            <div className="pt-2.5 border-t border-[#F0F0EE] flex items-center gap-3.5">
              <div className="relative shrink-0">
                <canvas
                  ref={canvasRef}
                  width={WHEEL_SIZE}
                  height={WHEEL_SIZE}
                  onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    isDraggingRef.current = true;
                    pickColorAtClientPos(e.clientX, e.clientY);
                  }}
                  onPointerMove={(e) => {
                    if (!isDraggingRef.current) return;
                    pickColorAtClientPos(e.clientX, e.clientY);
                  }}
                  onPointerUp={() => {
                    isDraggingRef.current = false;
                  }}
                  onPointerCancel={() => {
                    isDraggingRef.current = false;
                  }}
                  aria-label="Interactive circular color wheel"
                  className="w-[140px] h-[140px] rounded-full cursor-crosshair touch-none shadow-inner ring-1 ring-slate-200 select-none"
                />
                {wheelCursor && (
                  <span
                    style={{
                      left: `${wheelCursor.x}%`,
                      top: `${wheelCursor.y}%`,
                      backgroundColor: value || "#FFFFFF",
                    }}
                    className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-2 border-white shadow-[0_0_0_1.5px_rgba(15,23,42,0.5)]"
                  />
                )}
              </div>

              <div className="flex-1 min-w-0 flex flex-col gap-2">
                <span className="text-[11px] font-medium text-[#5F6368] leading-tight">
                  Tap or drag anywhere on the wheel
                </span>

                <div className="flex items-center gap-2">
                  <span
                    className="w-7 h-7 rounded-full border border-slate-300 shrink-0 shadow-2xs"
                    style={{ backgroundColor: value || "#FFFFFF" }}
                  />
                  <input
                    type="text"
                    aria-label="Hex color code"
                    value={hexDraft}
                    onChange={(e) => handleHexInput(e.target.value)}
                    placeholder="#1E2125"
                    maxLength={7}
                    className="w-full min-w-0 px-2 py-1.5 text-[11px] font-mono uppercase rounded-lg border border-[#E8E8E5] bg-[#FAFAF8] text-[#202124] focus:outline-none focus:ring-1 focus:ring-[#4468E8]"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="w-full py-1.5 rounded-lg text-xs font-semibold bg-[#4468E8] hover:bg-[#3455D1] text-white transition-colors"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

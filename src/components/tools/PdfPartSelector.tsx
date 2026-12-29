"use client";

import { useEffect, useRef, useState } from "react";
import {
  parsePartSelection,
  type PartSelectionFractions,
} from "@/lib/pdf/mergePdf";

interface Props {
  file: File;
  value: string;
  onChange: (value: string) => void;
}

const PRESETS: { label: string; value: string }[] = [
  { label: "Whole", value: "whole" },
  { label: "Top half", value: "top-half" },
  { label: "Bottom half", value: "bottom-half" },
  { label: "Top third", value: "top-third" },
  { label: "Middle third", value: "middle-third" },
  { label: "Bottom third", value: "bottom-third" },
];

export default function PdfPartSelector({ file, value, onChange }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [canvasHeight, setCanvasHeight] = useState(0);
  const [dragging, setDragging] = useState<"top" | "bottom" | null>(null);
  const parsed: PartSelectionFractions = parsePartSelection(value);
  const topFrac = parsed.topFrac;
  const bottomFrac = parsed.bottomFrac;

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const pdfjsLib = await import("pdfjs-dist");
      pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.js";
      const buffer = await file.arrayBuffer();
      const doc = await pdfjsLib.getDocument({ data: new Uint8Array(buffer) }).promise;
      if (cancelled) return;
      const page = await doc.getPage(1);
      if (cancelled) return;

      const container = containerRef.current;
      const canvas = canvasRef.current;
      if (!container || !canvas) return;

      const baseViewport = page.getViewport({ scale: 1 });
      const scale = (container.clientWidth || 220) / baseViewport.width;
      const viewport = page.getViewport({ scale });
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      setCanvasHeight(viewport.height);

      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      await page.render({ canvasContext: ctx, viewport }).promise;
    })().catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [file]);

  useEffect(() => {
    if (!dragging) return;
    const onMove = (e: MouseEvent) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const y = e.clientY - rect.top;
      const frac = Math.max(0, Math.min(1, y / rect.height));
      if (dragging === "top") {
        const newTop = Math.min(frac, bottomFrac - 0.02);
        onChange(`custom:${(newTop * 100).toFixed(1)}:${(bottomFrac * 100).toFixed(1)}`);
      } else {
        const newBottom = Math.max(frac, topFrac + 0.02);
        onChange(`custom:${(topFrac * 100).toFixed(1)}:${(newBottom * 100).toFixed(1)}`);
      }
    };
    const onUp = () => setDragging(null);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, [dragging, topFrac, bottomFrac, onChange]);

  const topPx = topFrac * canvasHeight;
  const bottomPx = bottomFrac * canvasHeight;

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-1.5">
        {PRESETS.map((preset) => (
          <button
            key={preset.value}
            type="button"
            onClick={() => onChange(preset.value)}
            className={`px-2 py-1 text-[10px] rounded-lg border transition-colors ${
              value === preset.value
                ? "bg-[#4468E8] text-white border-[#4468E8]"
                : "bg-white text-[#202124] border-[#E8E8E5] hover:border-[#4468E8]"
            }`}
          >
            {preset.label}
          </button>
        ))}
      </div>

      <div
        ref={containerRef}
        className="relative w-full max-w-[220px] rounded-lg border border-[#E8E8E5] overflow-hidden bg-[#FAFAF8]"
      >
        <canvas ref={canvasRef} className="block w-full h-auto" />
        {canvasHeight > 0 && (
          <>
            <div
              className="absolute left-0 right-0 bg-[#4468E8]/15 border-y-2 border-[#4468E8]"
              style={{ top: topPx, height: bottomPx - topPx }}
            />
            <div
              className="absolute left-0 right-0 h-2 cursor-ns-resize bg-[#4468E8]"
              style={{ top: topPx - 1 }}
              onMouseDown={() => setDragging("top")}
            />
            <div
              className="absolute left-0 right-0 h-2 cursor-ns-resize bg-[#4468E8]"
              style={{ top: bottomPx - 1 }}
              onMouseDown={() => setDragging("bottom")}
            />
          </>
        )}
      </div>

      <p className="text-[10px] text-[#70757A] font-mono">
        Selected: {(topFrac * 100).toFixed(0)}% to {(bottomFrac * 100).toFixed(0)}%
      </p>
    </div>
  );
}

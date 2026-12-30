"use client";

import { useEffect, useRef, useState } from "react";
import { parsePartSelection } from "@/lib/pdf/mergePdf";

interface Props {
  file: File;
  value: string;
  onChange: (value: string) => void;
}

type DragMode = "create" | "top" | "bottom" | "move" | null;

export default function PdfPartSelector({ file, value, onChange }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [canvasHeight, setCanvasHeight] = useState(0);
  const [dragMode, setDragMode] = useState<DragMode>(null);
  const parsed = parsePartSelection(value);
  const topFrac = parsed.topFrac;
  const bottomFrac = parsed.bottomFrac;

  const dragStartRef = useRef<{ frac: number; top: number; bottom: number } | null>(
    null
  );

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
      const scale = (container.clientWidth || 260) / baseViewport.width;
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

  const clientYToFraction = (clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return 0;
    const rect = canvas.getBoundingClientRect();
    return Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
  };

  useEffect(() => {
    if (!dragMode) return;
    const onMove = (e: MouseEvent) => {
      const frac = clientYToFraction(e.clientY);
      if (dragMode === "create") {
        const start = dragStartRef.current?.frac ?? frac;
        const top = Math.min(start, frac);
        const bottom = Math.max(start, frac);
        if (bottom - top < 0.02) return;
        onChange(`custom:${(top * 100).toFixed(1)}:${(bottom * 100).toFixed(1)}`);
      } else if (dragMode === "top") {
        const newTop = Math.min(frac, bottomFrac - 0.02);
        onChange(`custom:${(newTop * 100).toFixed(1)}:${(bottomFrac * 100).toFixed(1)}`);
      } else if (dragMode === "bottom") {
        const newBottom = Math.max(frac, topFrac + 0.02);
        onChange(`custom:${(topFrac * 100).toFixed(1)}:${(newBottom * 100).toFixed(1)}`);
      } else if (dragMode === "move" && dragStartRef.current) {
        const delta = frac - dragStartRef.current.frac;
        let newTop = dragStartRef.current.top + delta;
        let newBottom = dragStartRef.current.bottom + delta;
        const height = newBottom - newTop;
        if (newTop < 0) {
          newTop = 0;
          newBottom = height;
        }
        if (newBottom > 1) {
          newBottom = 1;
          newTop = 1 - height;
        }
        onChange(`custom:${(newTop * 100).toFixed(1)}:${(newBottom * 100).toFixed(1)}`);
      }
    };
    const onUp = () => {
      setDragMode(null);
      dragStartRef.current = null;
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, [dragMode, topFrac, bottomFrac, onChange]);

  const topPx = topFrac * canvasHeight;
  const bottomPx = bottomFrac * canvasHeight;

  return (
    <div className="space-y-2">
      <p className="text-[10px] text-[#70757A]">
        Drag on the page to select a part. Drag the blue band to move it. Drag
        its top or bottom edge to resize it.
      </p>

      <div
        ref={containerRef}
        className="relative w-full max-w-[260px] rounded-lg border border-[#E8E8E5] overflow-hidden bg-[#FAFAF8] select-none"
      >
        <canvas
          ref={canvasRef}
          className="block w-full h-auto cursor-crosshair"
          onMouseDown={(e) => {
            const frac = clientYToFraction(e.clientY);
            dragStartRef.current = { frac, top: frac, bottom: frac };
            setDragMode("create");
          }}
        />
        {canvasHeight > 0 && (
          <>
            <div
              className="absolute left-0 right-0 bg-[#4468E8]/20 border-y-2 border-[#4468E8] cursor-move"
              style={{ top: topPx, height: Math.max(4, bottomPx - topPx) }}
              onMouseDown={(e) => {
                e.stopPropagation();
                const frac = clientYToFraction(e.clientY);
                if (topFrac <= 0.001 && bottomFrac >= 0.999) {
                  // The whole page is selected, so dragging starts a new selection.
                  dragStartRef.current = { frac, top: frac, bottom: frac };
                  setDragMode("create");
                  return;
                }
                dragStartRef.current = {
                  frac,
                  top: topFrac,
                  bottom: bottomFrac,
                };
                setDragMode("move");
              }}
            />
            <div
              className="absolute left-0 right-0 h-3 cursor-ns-resize bg-[#4468E8]"
              style={{ top: topPx - 1 }}
              onMouseDown={(e) => {
                e.stopPropagation();
                setDragMode("top");
              }}
            />
            <div
              className="absolute left-0 right-0 h-3 cursor-ns-resize bg-[#4468E8]"
              style={{ top: bottomPx - 2 }}
              onMouseDown={(e) => {
                e.stopPropagation();
                setDragMode("bottom");
              }}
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

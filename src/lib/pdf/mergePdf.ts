import { PDFDocument, rgb } from "pdf-lib";

export interface MergePdfFileItem {
  id: string;
  file: File;
  name: string;
  size: number;
  pageCount?: number;
  selectedPages?: string;
  partSelection?: string;
}

export type MergeMode = "smart-pack" | "standard";
export type MergePageSize = "a4" | "letter";

export interface MergePdfOptions {
  mode?: MergeMode;
  pageSize?: MergePageSize;
  gapPoints?: number;
  marginPoints?: number;
  showDivider?: boolean;
  pageRanges?: string[];
  partSelections?: string[];
  onProgress?: (progress: number, current: number, total: number) => void;
}

export interface MergePdfResult {
  blob: Blob;
  uint8Array: Uint8Array;
  pageCount: number;
  sourcePageCount: number;
  modeUsed: MergeMode;
}

const PAGE_DIMENSIONS: Record<MergePageSize, { width: number; height: number }> = {
  a4: { width: 595.28, height: 841.89 },
  letter: { width: 612, height: 792 },
};

/**
 * Turns a page selection like "1-3, 5, 8" into zero-based page indices.
 * An empty selection means all pages are used.
 */
export function parsePageSelection(
  input: string | undefined,
  pageCount: number
): number[] {
  const all = Array.from({ length: pageCount }, (_, i) => i);
  if (!input || !input.trim()) return all;

  const picked = new Set<number>();
  for (const rawPart of input.split(",")) {
    const part = rawPart.trim();
    if (!part) continue;

    const rangeMatch = part.match(/^(\d+)\s*-\s*(\d+)$/);
    if (rangeMatch) {
      const a = Number(rangeMatch[1]);
      const b = Number(rangeMatch[2]);
      const start = Math.min(a, b);
      const end = Math.max(a, b);
      for (let n = start; n <= end; n++) {
        if (n >= 1 && n <= pageCount) picked.add(n - 1);
      }
      continue;
    }

    if (/^\d+$/.test(part)) {
      const n = Number(part);
      if (n >= 1 && n <= pageCount) picked.add(n - 1);
    }
  }

  return Array.from(picked).sort((a, b) => a - b);
}

/**
 * Returns true when the selection text is not valid for the page count.
 */
export function isValidPageSelection(
  input: string | undefined,
  pageCount: number
): boolean {
  if (!input || !input.trim()) return true;
  return input
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean)
    .every(
      (p) =>
        /^\d+\s*-\s*\d+$/.test(p) ||
        (/^\d+$/.test(p) && Number(p) >= 1 && Number(p) <= pageCount)
    );
}

export interface PartSelectionFractions {
  auto: boolean;
  topFrac: number;
  bottomFrac: number;
}

/**
 * Turns a part selection into vertical fractions of a page.
 * "whole" keeps automatic content detection.
 */
export function parsePartSelection(
  input: string | undefined
): PartSelectionFractions {
  const value = (input || "whole").trim().toLowerCase();
  if (value === "whole" || value === "auto" || value === "") {
    return { auto: true, topFrac: 0, bottomFrac: 1 };
  }
  if (value === "top-half") return { auto: false, topFrac: 0, bottomFrac: 0.5 };
  if (value === "bottom-half") return { auto: false, topFrac: 0.5, bottomFrac: 1 };
  if (value === "top-third") return { auto: false, topFrac: 0, bottomFrac: 1 / 3 };
  if (value === "middle-third")
    return { auto: false, topFrac: 1 / 3, bottomFrac: 2 / 3 };
  if (value === "bottom-third") return { auto: false, topFrac: 2 / 3, bottomFrac: 1 };

  const customMatch = value.match(/^custom:(\d+(?:\.\d+)?):(\d+(?:\.\d+)?)$/);
  if (customMatch) {
    const top = Math.max(0, Math.min(100, Number(customMatch[1])));
    const bottom = Math.max(0, Math.min(100, Number(customMatch[2])));
    const topFrac = Math.min(top, bottom) / 100;
    const bottomFrac = Math.max(top, bottom) / 100;
    return { auto: false, topFrac, bottomFrac };
  }

  return { auto: true, topFrac: 0, bottomFrac: 1 };
}

export function isValidPartSelection(input: string | undefined): boolean {
  const value = (input || "whole").trim().toLowerCase();
  if (
    value === "whole" ||
    value === "auto" ||
    value === "" ||
    value === "top-half" ||
    value === "bottom-half" ||
    value === "top-third" ||
    value === "middle-third" ||
    value === "bottom-third"
  ) {
    return true;
  }
  const customMatch = value.match(/^custom:(\d+(?:\.\d+)?):(\d+(?:\.\d+)?)$/);
  if (customMatch) {
    const top = Number(customMatch[1]);
    const bottom = Number(customMatch[2]);
    return top >= 0 && top <= 100 && bottom >= 0 && bottom <= 100 && top !== bottom;
  }
  return false;
}

/**
 * Inspects a rendered PDF page using pdfjs-dist to find the vertical content span
 * (ignoring empty top/bottom margins so partial pages can be packed together).
 */
async function detectVerticalContentFractions(
  pdfjsPage: any
): Promise<{ topFrac: number; bottomFrac: number; isEmpty: boolean }> {
  const viewport = pdfjsPage.getViewport({ scale: 0.85 });
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.floor(viewport.width));
  canvas.height = Math.max(1, Math.floor(viewport.height));
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) {
    return { topFrac: 0, bottomFrac: 1, isEmpty: false };
  }

  // Paint white base in case PDF page has transparent backdrop
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  await pdfjsPage.render({
    canvasContext: ctx,
    viewport,
  }).promise;

  const { width, height } = canvas;
  const data = ctx.getImageData(0, 0, width, height).data;

  // Sample background color at bottom corners (usually blank margin on partial pages)
  const sampleIdx = (x: number, y: number) => (y * width + x) * 4;
  const brIdx = sampleIdx(Math.max(0, width - 4), Math.max(0, height - 4));
  const blIdx = sampleIdx(Math.min(width - 1, 4), Math.max(0, height - 4));
  const bgR = Math.round((data[brIdx] + data[blIdx]) / 2);
  const bgG = Math.round((data[brIdx + 1] + data[blIdx + 1]) / 2);
  const bgB = Math.round((data[brIdx + 2] + data[blIdx + 2]) / 2);

  let minRow = -1;
  let maxRow = -1;
  const stepX = Math.max(1, Math.floor(width / 220));

  for (let y = 0; y < height; y++) {
    let rowHasInk = false;
    const rowBase = y * width * 4;
    for (let x = 0; x < width; x += stepX) {
      const idx = rowBase + x * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];

      const diffFromWhite = 255 - r + (255 - g) + (255 - b);
      const diffFromCorner =
        Math.abs(r - bgR) + Math.abs(g - bgG) + Math.abs(b - bgB);

      if (diffFromWhite > 26 && diffFromCorner > 22) {
        rowHasInk = true;
        break;
      }
    }
    if (rowHasInk) {
      if (minRow === -1) minRow = y;
      maxRow = y;
    }
  }

  if (minRow === -1 || maxRow === -1) {
    return { topFrac: 0, bottomFrac: 0.05, isEmpty: true };
  }

  // Add subtle vertical breathing room (~1.5% of page height above and below ink)
  const padPx = Math.max(6, Math.round(height * 0.015));
  const topPx = Math.max(0, minRow - padPx);
  const bottomPx = Math.min(height, maxRow + 1 + padPx);

  return {
    topFrac: topPx / height,
    bottomFrac: bottomPx / height,
    isEmpty: false,
  };
}

/**
 * Renders a rotated PDF page slice to a high-DPI PNG data URL for seamless fallback embedding.
 */
async function renderRotatedSlicePng(
  pdfjsPage: any,
  topFrac: number,
  bottomFrac: number
): Promise<{ pngBytes: Uint8Array; widthPt: number; heightPt: number }> {
  const unscaled = pdfjsPage.getViewport({ scale: 1 });
  const scale = 2.5;
  const vp = pdfjsPage.getViewport({ scale });

  const fullCanvas = document.createElement("canvas");
  fullCanvas.width = Math.max(1, Math.ceil(vp.width));
  fullCanvas.height = Math.max(1, Math.ceil(vp.height));
  const fullCtx = fullCanvas.getContext("2d")!;
  fullCtx.fillStyle = "#ffffff";
  fullCtx.fillRect(0, 0, fullCanvas.width, fullCanvas.height);

  await pdfjsPage.render({ canvasContext: fullCtx, viewport: vp }).promise;

  const sy = Math.floor(topFrac * fullCanvas.height);
  const sh = Math.max(1, Math.ceil((bottomFrac - topFrac) * fullCanvas.height));

  const sliceCanvas = document.createElement("canvas");
  sliceCanvas.width = fullCanvas.width;
  sliceCanvas.height = sh;
  const sliceCtx = sliceCanvas.getContext("2d")!;
  sliceCtx.drawImage(fullCanvas, 0, sy, fullCanvas.width, sh, 0, 0, fullCanvas.width, sh);

  const dataUrl = sliceCanvas.toDataURL("image/png");
  const base64 = dataUrl.split(",")[1];
  const binary = atob(base64);
  const pngBytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    pngBytes[i] = binary.charCodeAt(i);
  }

  return {
    pngBytes,
    widthPt: unscaled.width,
    heightPt: (bottomFrac - topFrac) * unscaled.height,
  };
}

/**
 * Standard 1-to-1 append merge (legacy/exact page preservation).
 */
async function mergeStandard(
  buffers: ArrayBuffer[],
  onProgress?: (progress: number, current: number, total: number) => void,
  pageRanges?: string[],
  partSelections?: string[]
): Promise<MergePdfResult> {
  const mergedPdf = await PDFDocument.create();
  let totalPages = 0;

  for (let i = 0; i < buffers.length; i++) {
    const srcDoc = await PDFDocument.load(buffers[i], { ignoreEncryption: true });
    const selectedPages = parsePageSelection(
      pageRanges?.[i],
      srcDoc.getPageCount()
    );
    const part = parsePartSelection(partSelections?.[i]);

    for (const pageIndex of selectedPages) {
      const srcPage = srcDoc.getPage(pageIndex);
      const rot = ((srcPage.getRotation().angle % 360) + 360) % 360;

      if (part.auto || rot !== 0) {
        const [copied] = await mergedPdf.copyPages(srcDoc, [pageIndex]);
        mergedPdf.addPage(copied);
      } else {
        const cropBox = srcPage.getCropBox();
        const cropTop =
          cropBox.y + cropBox.height - part.topFrac * cropBox.height;
        const cropBottom =
          cropBox.y + cropBox.height - part.bottomFrac * cropBox.height;

        const embeddedSlice = await mergedPdf.embedPage(srcPage, {
          left: cropBox.x,
          right: cropBox.x + cropBox.width,
          bottom: Math.max(cropBox.y, cropBottom),
          top: Math.min(cropBox.y + cropBox.height, cropTop),
        });

        const sliceH = (part.bottomFrac - part.topFrac) * cropBox.height;
        const newPage = mergedPdf.addPage([cropBox.width, sliceH]);
        newPage.drawPage(embeddedSlice, {
          x: 0,
          y: 0,
          width: cropBox.width,
          height: sliceH,
        });
      }
      totalPages += 1;
    }

    if (onProgress) {
      onProgress(Math.round(((i + 1) / buffers.length) * 100), i + 1, buffers.length);
    }
  }

  if (totalPages === 0) {
    throw new Error("Select at least one page to merge.");
  }

  const uint8Array = await mergedPdf.save();
  const blob = new Blob([uint8Array as unknown as BlobPart], { type: "application/pdf" });

  return {
    blob,
    uint8Array,
    pageCount: totalPages,
    sourcePageCount: totalPages,
    modeUsed: "standard",
  };
}

/**
 * Smart content-aware merge: detects actual ink bounds on each page and packs
 * multiple half-page / third-page / partial PDFs onto shared pages automatically.
 */
async function mergeSmartPack(
  buffers: ArrayBuffer[],
  options: MergePdfOptions
): Promise<MergePdfResult> {
  const pageSize = options.pageSize || "a4";
  const targetDims = PAGE_DIMENSIONS[pageSize];
  const marginY = options.marginPoints ?? 20;
  const marginX = 12;
  const gapY = options.gapPoints ?? 14;
  const showDivider = options.showDivider ?? true;

  const pdfjsLib = await import("pdfjs-dist");
  if (typeof window !== "undefined" && !pdfjsLib.GlobalWorkerOptions.workerSrc) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;
  }

  const mergedPdf = await PDFDocument.create();
  const targetW = targetDims.width;
  const targetH = targetDims.height;
  const usableW = targetW - marginX * 2;
  const usableH = targetH - marginY * 2;

  let currentOutPage = mergedPdf.addPage([targetW, targetH]);
  let cursorY = targetH - marginY;
  let hasContentOnCurrentPage = false;
  let sourcePageCount = 0;

  for (let fileIdx = 0; fileIdx < buffers.length; fileIdx++) {
    const buf = buffers[fileIdx];
    const srcPdfLibDoc = await PDFDocument.load(buf, { ignoreEncryption: true });
    const pdfjsTask = pdfjsLib.getDocument({ data: new Uint8Array(buf.slice(0)) });
    const srcPdfJsDoc = await pdfjsTask.promise;

    const numPages = srcPdfLibDoc.getPageCount();
    const selectedPages = new Set(
      parsePageSelection(options.pageRanges?.[fileIdx], numPages)
    );

    for (let pIdx = 0; pIdx < numPages; pIdx++) {
      if (!selectedPages.has(pIdx)) continue;
      sourcePageCount++;
      const srcPage = srcPdfLibDoc.getPage(pIdx);
      const pdfjsPage = await srcPdfJsDoc.getPage(pIdx + 1);

      const rot = ((srcPage.getRotation().angle % 360) + 360) % 360;
      const cropBox = srcPage.getCropBox();

      // Inspect visual ink bounds
      const part = parsePartSelection(options.partSelections?.[fileIdx]);
      const bounds = part.auto
        ? await detectVerticalContentFractions(pdfjsPage)
        : {
            topFrac: part.topFrac,
            bottomFrac: part.bottomFrac,
            isEmpty: false,
          };

      // Skip totally blank pages when packing (unless it's the only page in the whole job)
      if (bounds.isEmpty && (numPages > 1 || buffers.length > 1)) {
        continue;
      }

      // Compute cropped dimensions
      const isRotated = rot !== 0;
      let sliceW = cropBox.width;
      let sliceH = (bounds.bottomFrac - bounds.topFrac) * cropBox.height;

      if (isRotated) {
        const vp1 = pdfjsPage.getViewport({ scale: 1 });
        sliceW = vp1.width;
        sliceH = (bounds.bottomFrac - bounds.topFrac) * vp1.height;
      }

      // Scale down only if source is wider than target sheet, or taller than a single full page
      let scale = sliceW > targetW ? usableW / sliceW : 1;
      let drawnW = sliceW * scale;
      let drawnH = sliceH * scale;

      // If this single page is nearly a full page (> 90% of usable height) and we have no partial pack reason to shrink,
      // place it cleanly on its own page!
      if (drawnH > usableH) {
        const fitScale = Math.min(usableW / sliceW, usableH / sliceH);
        scale = fitScale;
        drawnW = sliceW * scale;
        drawnH = sliceH * scale;
      }

      const neededH = hasContentOnCurrentPage ? drawnH + gapY : drawnH;
      const remainingH = cursorY - marginY;

      if (hasContentOnCurrentPage && neededH > remainingH) {
        // Not enough room left on current page -> start a new page
        currentOutPage = mergedPdf.addPage([targetW, targetH]);
        cursorY = targetH - marginY;
        hasContentOnCurrentPage = false;
      }

      if (hasContentOnCurrentPage) {
        if (showDivider) {
          const dividerY = cursorY - gapY / 2;
          currentOutPage.drawLine({
            start: { x: 32, y: dividerY },
            end: { x: targetW - 32, y: dividerY },
            thickness: 0.6,
            color: rgb(0.84, 0.86, 0.89),
          });
        }
        cursorY -= gapY;
      }

      const drawX = drawnW <= targetW ? (targetW - drawnW) / 2 : marginX;
      const drawY = cursorY - drawnH;

      if (!isRotated) {
        const cropTop = cropBox.y + cropBox.height - bounds.topFrac * cropBox.height;
        const cropBottom = cropBox.y + cropBox.height - bounds.bottomFrac * cropBox.height;

        const embeddedSlice = await mergedPdf.embedPage(srcPage, {
          left: cropBox.x,
          right: cropBox.x + cropBox.width,
          bottom: Math.max(cropBox.y, cropBottom),
          top: Math.min(cropBox.y + cropBox.height, cropTop),
        });

        currentOutPage.drawPage(embeddedSlice, {
          x: drawX,
          y: drawY,
          width: drawnW,
          height: drawnH,
        });
      } else {
        // Fallback for rotated pages (90/180/270): crisp 2.5x PNG slice
        const rendered = await renderRotatedSlicePng(
          pdfjsPage,
          bounds.topFrac,
          bounds.bottomFrac
        );
        const embeddedImg = await mergedPdf.embedPng(rendered.pngBytes);
        currentOutPage.drawImage(embeddedImg, {
          x: drawX,
          y: drawY,
          width: drawnW,
          height: drawnH,
        });
      }

      cursorY -= drawnH;
      hasContentOnCurrentPage = true;
    }

    if (options.onProgress) {
      options.onProgress(
        Math.round(((fileIdx + 1) / buffers.length) * 100),
        fileIdx + 1,
        buffers.length
      );
    }
  }

  if (sourcePageCount === 0) {
    throw new Error("Select at least one page to merge.");
  }

  const uint8Array = await mergedPdf.save();
  const blob = new Blob([uint8Array as unknown as BlobPart], { type: "application/pdf" });

  return {
    blob,
    uint8Array,
    pageCount: mergedPdf.getPageCount(),
    sourcePageCount,
    modeUsed: "smart-pack",
  };
}

/**
 * Merges multiple PDF files into one single PDF document.
 * Defaults to "smart-pack" mode which automatically packs half-pages / partial pages onto shared pages.
 * Runs 100% client-side in the user's browser.
 */
export async function mergePdfFiles(
  files: (File | ArrayBuffer)[],
  optionsOrProgress?:
    | MergePdfOptions
    | ((progress: number, current: number, total: number) => void)
): Promise<MergePdfResult> {
  if (!files || files.length === 0) {
    throw new Error("No PDF files provided to merge.");
  }

  const options: MergePdfOptions =
    typeof optionsOrProgress === "function"
      ? { mode: "smart-pack", onProgress: optionsOrProgress }
      : optionsOrProgress || { mode: "smart-pack" };

  const buffers: ArrayBuffer[] = [];
  for (const item of files) {
    buffers.push(item instanceof File ? await item.arrayBuffer() : item);
  }

  const mode = options.mode ?? "smart-pack";
  if (mode === "standard") {
    return mergeStandard(
      buffers,
      options.onProgress,
      options.pageRanges,
      options.partSelections
    );
  }

  return mergeSmartPack(buffers, options);
}

/**
 * Returns the page count of a PDF file quickly without full rendering.
 */
export async function getPdfPageCount(file: File): Promise<number> {
  try {
    const buf = await file.arrayBuffer();
    const doc = await PDFDocument.load(buf, { ignoreEncryption: true });
    return doc.getPageCount();
  } catch {
    return 1;
  }
}

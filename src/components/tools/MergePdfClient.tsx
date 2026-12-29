"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  FileStack,
  Upload,
  ArrowUp,
  ArrowDown,
  Trash2,
  CheckCircle2,
  Download,
  Plus,
  RefreshCw,
  FileText,
  Sparkles,
  Layers,
  Eye,
} from "lucide-react";
import { toast } from "sonner";
import { ToolsLayout } from "./ToolsLayout";
import {
  mergePdfFiles,
  getPdfPageCount,
  MergePdfFileItem,
  MergeMode,
  MergePageSize,
  isValidPageSelection,
  isValidPartSelection,
} from "@/lib/pdf/mergePdf";

export const MergePdfClient: React.FC = () => {
  const [files, setFiles] = useState<MergePdfFileItem[]>([]);
  const [isMerging, setIsMerging] = useState(false);
  const [outputFilename, setOutputFilename] = useState("merged-document.pdf");

  // Smart Packing Options (Default: smart-pack)
  const [mergeMode, setMergeMode] = useState<MergeMode>("smart-pack");
  const [pageSize, setPageSize] = useState<MergePageSize>("a4");
  const [gapPoints, setGapPoints] = useState<number>(14);
  const [showDivider, setShowDivider] = useState<boolean>(true);

  const [mergedResult, setMergedResult] = useState<{
    blob: Blob;
    uint8Array: Uint8Array;
    url: string;
    pageCount: number;
    sourcePageCount: number;
    modeUsed: MergeMode;
    size: number;
  } | null>(null);

  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [isGeneratingPreview, setIsGeneratingPreview] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Render thumbnails of the merged PDF so the user can visually verify packed pages immediately
  useEffect(() => {
    if (!mergedResult) {
      setPreviewUrls([]);
      return;
    }

    let cancelled = false;
    const renderPreviews = async () => {
      setIsGeneratingPreview(true);
      try {
        const pdfjsLib = await import("pdfjs-dist");
        if (typeof window !== "undefined" && !pdfjsLib.GlobalWorkerOptions.workerSrc) {
          pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;
        }
        const loadingTask = pdfjsLib.getDocument({
          data: new Uint8Array(mergedResult.uint8Array),
        });
        const pdf = await loadingTask.promise;
        const maxPreview = Math.min(pdf.numPages, 6);
        const urls: string[] = [];

        for (let i = 1; i <= maxPreview; i++) {
          if (cancelled) return;
          const page = await pdf.getPage(i);
          const vp = page.getViewport({ scale: 0.65 });
          const canvas = document.createElement("canvas");
          canvas.width = Math.round(vp.width);
          canvas.height = Math.round(vp.height);
          const ctx = canvas.getContext("2d");
          if (!ctx) continue;
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          await page.render({ canvasContext: ctx, viewport: vp }).promise;
          urls.push(canvas.toDataURL("image/png"));
        }

        if (!cancelled) setPreviewUrls(urls);
      } catch (err) {
        console.error("Failed to generate merged preview:", err);
      } finally {
        if (!cancelled) setIsGeneratingPreview(false);
      }
    };

    renderPreviews();
    return () => {
      cancelled = true;
    };
  }, [mergedResult]);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const selected = Array.from(e.target.files);

    const newItems: MergePdfFileItem[] = [];
    for (const f of selected) {
      if (f.type !== "application/pdf" && !f.name.toLowerCase().endsWith(".pdf")) {
        toast.error(`${f.name} is not a valid PDF file`);
        continue;
      }
      const pageCount = await getPdfPageCount(f);
      newItems.push({
        id: `${f.name}-${Date.now()}-${Math.random()}`,
        file: f,
        name: f.name,
        size: f.size,
        pageCount,
        selectedPages: "",
        partSelection: "whole",
      });
    }

    setFiles((prev) => [...prev, ...newItems]);
    e.target.value = "";
  };

  const handleDropFiles = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!e.dataTransfer.files || e.dataTransfer.files.length === 0) return;
    const dropped = Array.from(e.dataTransfer.files);
    const newItems: MergePdfFileItem[] = [];
    for (const f of dropped) {
      if (f.type !== "application/pdf" && !f.name.toLowerCase().endsWith(".pdf")) {
        toast.error(`${f.name} is not a valid PDF file`);
        continue;
      }
      const pageCount = await getPdfPageCount(f);
      newItems.push({
        id: `${f.name}-${Date.now()}-${Math.random()}`,
        file: f,
        name: f.name,
        size: f.size,
        pageCount,
        selectedPages: "",
        partSelection: "whole",
      });
    }
    setFiles((prev) => [...prev, ...newItems]);
  };

  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    setFiles((prev) => {
      const copy = [...prev];
      const temp = copy[index - 1];
      copy[index - 1] = copy[index];
      copy[index] = temp;
      return copy;
    });
  };

  const handleMoveDown = (index: number) => {
    if (index === files.length - 1) return;
    setFiles((prev) => {
      const copy = [...prev];
      const temp = copy[index + 1];
      copy[index + 1] = copy[index];
      copy[index] = temp;
      return copy;
    });
  };

  const handleRemove = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const handlePageRangeChange = (id: string, value: string) => {
    setFiles((prev) =>
      prev.map((f) => (f.id === id ? { ...f, selectedPages: value } : f))
    );
  };

  const handlePartChange = (id: string, value: string) => {
    setFiles((prev) =>
      prev.map((f) =>
        f.id === id ? { ...f, partSelection: value } : f
      )
    );
  };

  const handleCustomRangeChange = (
    id: string,
    field: "top" | "bottom",
    value: string
  ) => {
    setFiles((prev) =>
      prev.map((f) => {
        if (f.id !== id) return f;
        const current = f.partSelection || "custom:0:50";
        const match = current.match(/^custom:(\d+(?:\.\d+)?):(\d+(?:\.\d+)?)$/);
        let top = match ? Number(match[1]) : 0;
        let bottom = match ? Number(match[2]) : 50;
        if (field === "top") top = Number(value);
        else bottom = Number(value);
        return { ...f, partSelection: `custom:${top}:${bottom}` };
      })
    );
  };

  const handleMerge = async () => {
    if (files.length < 2) {
      toast.error("Please add at least 2 PDF files to merge.");
      return;
    }

    for (const item of files) {
      if (!isValidPageSelection(item.selectedPages, item.pageCount || 1)) {
        toast.error(
          `Invalid page selection for ${item.name}. Use numbers or ranges like 1-3,5.`
        );
        return;
      }
      if (!isValidPartSelection(item.partSelection)) {
        toast.error(`Invalid page part selection for ${item.name}.`);
        return;
      }
    }

    setIsMerging(true);
    const visitorId =
      typeof window !== "undefined"
        ? (localStorage.getItem("buno_visitor_id") || "anonymous")
        : "anonymous";
    fetch("/api/analytics/tool", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tool: "merge-pdf", status: "started", visitorId }),
    }).catch(() => {});

    const toastId = toast.loading(
      mergeMode === "smart-pack"
        ? "Analyzing content & packing partial pages together..."
        : "Merging PDF files locally..."
    );

    try {
      const result = await mergePdfFiles(
        files.map((f) => f.file),
        {
          mode: mergeMode,
          pageSize,
          gapPoints,
          showDivider,
          pageRanges: files.map((f) => f.selectedPages || ""),
          partSelections: files.map((f) => f.partSelection || "whole"),
        }
      );
      const url = URL.createObjectURL(result.blob);
      setMergedResult({
        blob: result.blob,
        uint8Array: result.uint8Array,
        url,
        pageCount: result.pageCount,
        sourcePageCount: result.sourcePageCount,
        modeUsed: result.modeUsed,
        size: result.blob.size,
      });
      toast.success("PDFs merged successfully!", { id: toastId });
      fetch("/api/analytics/tool", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tool: "merge-pdf",
          status: "completed",
          visitorId,
          metadata: { pages: result.pageCount },
        }),
      }).catch(() => {});
    } catch (err: any) {
      fetch("/api/analytics/tool", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tool: "merge-pdf", status: "failed", visitorId }),
      }).catch(() => {});
      console.error("Merge error:", err);
      toast.error(err?.message || "Failed to merge PDF files.", { id: toastId });
    } finally {
      setIsMerging(false);
    }
  };

  const handleDownload = () => {
    if (!mergedResult) return;
    const a = document.createElement("a");
    a.href = mergedResult.url;
    a.download = outputFilename.endsWith(".pdf") ? outputFilename : `${outputFilename}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleReset = () => {
    if (mergedResult?.url) URL.revokeObjectURL(mergedResult.url);
    setMergedResult(null);
    setFiles([]);
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const pagesSaved = mergedResult
    ? Math.max(0, mergedResult.sourcePageCount - mergedResult.pageCount)
    : 0;

  return (
    <ToolsLayout
      title="Merge PDF Files"
      subtitle="Smart Auto-Pack automatically combines multiple half-page or partial PDFs onto shared pages — or merge them page-by-page. 100% client-side."
      activeTool="merge"
    >
      <div className="space-y-6">
        {/* Upload Zone if empty */}
        {files.length === 0 && !mergedResult && (
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDropFiles}
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-[#CBD5E1] hover:border-[#4468E8] bg-white rounded-2xl p-8 sm:p-12 text-center cursor-pointer transition-all hover:bg-[#EEF2FF]/20 group shadow-subtle space-y-4"
          >
            <div className="w-16 h-16 rounded-2xl bg-[#EEF2FF] text-[#4468E8] flex items-center justify-center mx-auto group-hover:scale-105 transition-transform">
              <FileStack className="w-8 h-8" />
            </div>

            <div>
              <h3 className="font-serif font-bold text-base sm:text-lg text-[#202124]">
                Choose PDF files to merge
              </h3>
              <p className="text-xs text-[#70757A] mt-1 max-w-md mx-auto">
                Drag and drop multiple PDFs here. Partial &amp; half-page PDFs are automatically packed together onto single pages to eliminate wasted whitespace.
              </p>
            </div>

            <div className="pt-2">
              <span className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#4468E8] hover:bg-[#3455D1] text-white text-xs font-semibold rounded-xl shadow-xs transition-colors">
                <Upload className="w-4 h-4" />
                Select PDF Files
              </span>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf,.pdf"
              multiple
              onChange={handleFileSelect}
              className="hidden"
            />
          </div>
        )}

        {/* File Queue, Merge Mode & Organization */}
        {files.length > 0 && !mergedResult && (
          <div className="bg-white rounded-2xl border border-[#E8E8E5] p-5 sm:p-6 shadow-subtle space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#F0F0EE]">
              <div>
                <h3 className="font-serif font-bold text-base text-[#202124] flex items-center gap-2">
                  <span>Files in Merge Queue</span>
                  <span className="px-2 py-0.5 rounded-full text-xs font-mono font-semibold bg-[#EEF2FF] text-[#4468E8]">
                    {files.length} {files.length === 1 ? "file" : "files"}
                  </span>
                </h3>
                <p className="text-xs text-[#70757A] mt-0.5">
                  Use the arrows to reorder files before merging.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#FAFAF8] hover:bg-[#F0F0EE] text-[#202124] rounded-lg text-xs font-medium border border-[#E8E8E5] transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add More</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFiles([])}
                  className="px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  Clear All
                </button>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf,.pdf"
                multiple
                onChange={handleFileSelect}
                className="hidden"
              />
            </div>

            {/* List of files */}
            <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
              {files.map((item, index) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl border border-[#E8E8E5] bg-[#FAFAF8] hover:bg-white hover:border-[#4468E8]/40 transition-all"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-6 h-6 rounded-full bg-white border border-[#E8E8E5] flex items-center justify-center text-xs font-mono font-bold text-[#70757A] shrink-0">
                      {index + 1}
                    </span>
                    <FileText className="w-5 h-5 text-[#4468E8] shrink-0" />
                    <div className="min-w-0 space-y-1.5">
                      <p className="text-xs font-semibold text-[#202124] truncate">
                        {item.name}
                      </p>
                      <p className="text-[11px] text-[#70757A]">
                        {formatSize(item.size)} • {item.pageCount || 1}{" "}
                        {item.pageCount === 1 ? "page" : "pages"}
                      </p>
                      <div className="flex items-center gap-1.5">
                        <label className="text-[10px] font-medium text-[#70757A] whitespace-nowrap">
                          Pages:
                        </label>
                        <input
                          type="text"
                          value={item.selectedPages || ""}
                          onChange={(e) =>
                            handlePageRangeChange(item.id, e.target.value)
                          }
                          placeholder="All (e.g. 1-3, 5)"
                          className="w-full max-w-[150px] px-2 py-1 text-[11px] rounded-lg border border-[#E8E8E5] focus:outline-none focus:ring-2 focus:ring-[#4468E8]/20 font-mono"
                        />
                      </div>

                      <div className="flex items-center gap-1.5">
                        <label className="text-[10px] font-medium text-[#70757A] whitespace-nowrap">
                          Part:
                        </label>
                        <select
                          value={
                            (item.partSelection || "whole").startsWith("custom")
                              ? "custom"
                              : item.partSelection || "whole"
                          }
                          onChange={(e) => {
                            if (e.target.value === "custom") {
                              handlePartChange(item.id, "custom:0:50");
                            } else {
                              handlePartChange(item.id, e.target.value);
                            }
                          }}
                          className="px-2 py-1 text-[11px] rounded-lg border border-[#E8E8E5] bg-white"
                        >
                          <option value="whole">Whole page</option>
                          <option value="top-half">Top half</option>
                          <option value="bottom-half">Bottom half</option>
                          <option value="top-third">Top third</option>
                          <option value="middle-third">Middle third</option>
                          <option value="bottom-third">Bottom third</option>
                          <option value="custom">Custom range</option>
                        </select>
                      </div>

                      {(item.partSelection || "").startsWith("custom") && (
                        <div className="flex items-center gap-1.5">
                          <label className="text-[10px] text-[#70757A]">
                            Top %
                          </label>
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={
                              (item.partSelection || "custom:0:50").split(":")[1]
                            }
                            onChange={(e) =>
                              handleCustomRangeChange(item.id, "top", e.target.value)
                            }
                            className="w-14 px-1.5 py-1 text-[11px] rounded-lg border border-[#E8E8E5] font-mono"
                          />
                          <label className="text-[10px] text-[#70757A]">
                            Bottom %
                          </label>
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={
                              (item.partSelection || "custom:0:50").split(":")[2]
                            }
                            onChange={(e) =>
                              handleCustomRangeChange(
                                item.id,
                                "bottom",
                                e.target.value
                              )
                            }
                            className="w-14 px-1.5 py-1 text-[11px] rounded-lg border border-[#E8E8E5] font-mono"
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleMoveUp(index)}
                      disabled={index === 0}
                      className="p-1.5 text-[#70757A] hover:text-[#202124] hover:bg-[#F5F5F3] disabled:opacity-30 rounded-lg transition-colors"
                      title="Move up"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMoveDown(index)}
                      disabled={index === files.length - 1}
                      className="p-1.5 text-[#70757A] hover:text-[#202124] hover:bg-[#F5F5F3] disabled:opacity-30 rounded-lg transition-colors"
                      title="Move down"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemove(item.id)}
                      className="p-1.5 text-[#70757A] hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Remove file"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Merge Layout Mode Panel */}
            <div className="rounded-xl border border-[#E8E8E5] bg-[#FAFAF8] p-4 space-y-3">
              <div className="text-xs font-bold text-[#202124] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#4468E8]" />
                <span>Page Layout Mode</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setMergeMode("smart-pack")}
                  className={`text-left p-3 rounded-xl border transition-all ${
                    mergeMode === "smart-pack"
                      ? "bg-white border-[#4468E8] ring-2 ring-[#4468E8]/20 shadow-2xs"
                      : "bg-white/60 border-[#E8E8E5] hover:bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#202124] flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#4468E8]" />
                      <span>Smart Auto-Pack</span>
                    </span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#EEF2FF] text-[#4468E8] font-semibold">
                      Recommended
                    </span>
                  </div>
                  <p className="text-[11px] text-[#70757A] mt-1 leading-relaxed">
                    Combines 2 half-pages, 3 partial PDFs, or short receipts onto 1 page automatically by trimming blank whitespace.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setMergeMode("standard")}
                  className={`text-left p-3 rounded-xl border transition-all ${
                    mergeMode === "standard"
                      ? "bg-white border-[#4468E8] ring-2 ring-[#4468E8]/20 shadow-2xs"
                      : "bg-white/60 border-[#E8E8E5] hover:bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#202124] flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-[#5F6368]" />
                      <span>Standard Append</span>
                    </span>
                  </div>
                  <p className="text-[11px] text-[#70757A] mt-1 leading-relaxed">
                    Keeps every source page on its own separate page in sequential order.
                  </p>
                </button>
              </div>

              {mergeMode === "smart-pack" && (
                <div className="pt-2 border-t border-[#E8E8E5] flex flex-wrap items-center gap-4 text-xs">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] text-[#70757A] font-medium">Sheet Size:</span>
                    <select
                      value={pageSize}
                      onChange={(e) => setPageSize(e.target.value as MergePageSize)}
                      className="px-2 py-1 rounded-lg border border-[#E8E8E5] bg-white text-xs font-medium"
                    >
                      <option value="a4">A4</option>
                      <option value="letter">US Letter</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] text-[#70757A] font-medium">Spacing:</span>
                    <select
                      value={gapPoints}
                      onChange={(e) => setGapPoints(Number(e.target.value))}
                      className="px-2 py-1 rounded-lg border border-[#E8E8E5] bg-white text-xs font-medium"
                    >
                      <option value={8}>Compact</option>
                      <option value={14}>Normal</option>
                      <option value={24}>Spacious</option>
                    </select>
                  </div>

                  <label className="inline-flex items-center gap-1.5 text-[11px] text-[#5F6368] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showDivider}
                      onChange={(e) => setShowDivider(e.target.checked)}
                      className="rounded border-slate-300 text-[#4468E8] focus:ring-[#4468E8]"
                    />
                    <span>Subtle separator line between combined PDFs</span>
                  </label>
                </div>
              )}
            </div>

            {/* Merge Settings & Action Bar */}
            <div className="pt-3 border-t border-[#F0F0EE] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
              <div className="flex items-center gap-2 max-w-sm w-full">
                <span className="text-xs text-[#70757A] whitespace-nowrap">Output Name:</span>
                <input
                  type="text"
                  value={outputFilename}
                  onChange={(e) => setOutputFilename(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-[#E8E8E5] focus:outline-none focus:ring-2 focus:ring-[#4468E8]/20 font-mono"
                  placeholder="merged-document.pdf"
                />
              </div>

              <button
                type="button"
                onClick={handleMerge}
                disabled={isMerging || files.length < 2}
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-[#4468E8] hover:bg-[#3455D1] disabled:opacity-50 text-white text-xs font-semibold rounded-xl shadow-sm transition-all"
              >
                <FileStack className="w-4 h-4" />
                <span>{isMerging ? "Merging..." : "Merge PDFs Now"}</span>
              </button>
            </div>
          </div>
        )}

        {/* Success / Visual Preview / Download State */}
        {mergedResult && (
          <div className="bg-white rounded-2xl border border-[#E8E8E5] p-6 sm:p-8 shadow-subtle text-center space-y-6 animate-in fade-in zoom-in-95">
            <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto shadow-xs">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div>
              <h3 className="font-serif font-bold text-lg text-[#202124]">
                PDFs Merged Successfully!
              </h3>
              <p className="text-xs text-[#70757A] mt-1 max-w-md mx-auto">
                Merged {mergedResult.sourcePageCount} source{" "}
                {mergedResult.sourcePageCount === 1 ? "page" : "pages"} into{" "}
                <strong className="text-[#202124]">
                  {mergedResult.pageCount} output {mergedResult.pageCount === 1 ? "page" : "pages"}
                </strong>{" "}
                ({formatSize(mergedResult.size)}).
                {pagesSaved > 0 && (
                  <span className="inline-block ml-1.5 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold">
                    Saved {pagesSaved} {pagesSaved === 1 ? "page" : "pages"}!
                  </span>
                )}
              </p>
            </div>

            {/* Live Page Preview Grid */}
            {(isGeneratingPreview || previewUrls.length > 0) && (
              <div className="bg-[#FAFAF8] border border-[#E8E8E5] rounded-xl p-4 space-y-3 text-left">
                <div className="flex items-center justify-between text-xs font-semibold text-[#5F6368]">
                  <span className="flex items-center gap-1.5">
                    <Eye className="w-3.5 h-3.5 text-[#4468E8]" />
                    <span>Merged Output Preview</span>
                  </span>
                  <span className="font-mono text-[11px] text-[#9AA0A6]">
                    Showing {previewUrls.length} of {mergedResult.pageCount} page
                    {mergedResult.pageCount === 1 ? "" : "s"}
                  </span>
                </div>

                {isGeneratingPreview ? (
                  <div className="py-8 flex justify-center">
                    <div className="w-6 h-6 border-2 border-[#4468E8] border-t-transparent rounded-full animate-spin" />
                  </div>
                ) : (
                  <div
                    className={
                      previewUrls.length === 1
                        ? "flex justify-center"
                        : previewUrls.length === 2
                        ? "grid grid-cols-1 sm:grid-cols-2 gap-4 justify-items-center max-w-lg mx-auto"
                        : "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 justify-items-center"
                    }
                  >
                    {previewUrls.map((url, idx) => (
                      <div key={idx} className="space-y-1.5 w-full max-w-[230px]">
                        <div className="bg-white border border-slate-200 rounded-lg shadow-xs overflow-hidden">
                          <img
                            src={url}
                            alt={`Merged Page ${idx + 1}`}
                            className="w-full h-auto object-contain"
                          />
                        </div>
                        <p className="text-[11px] font-mono text-center text-[#70757A]">
                          Page {idx + 1}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleDownload}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl shadow-sm transition-all"
              >
                <Download className="w-4 h-4" />
                <span>Download Merged PDF</span>
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#FAFAF8] hover:bg-[#F0F0EE] text-[#202124] text-xs font-semibold rounded-xl border border-[#E8E8E5] transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Merge More Files</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </ToolsLayout>
  );
};

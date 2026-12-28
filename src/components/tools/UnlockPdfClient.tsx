"use client";

import React, { useState, useRef } from "react";
import {
  Unlock,
  Upload,
  CheckCircle2,
  Download,
  RefreshCw,
  AlertCircle,
  Loader2,
  FileText,
} from "lucide-react";
import { toast } from "sonner";
import { ToolsLayout } from "./ToolsLayout";
import { unlockPdfDocument } from "@/lib/pdf/unlockPdf";

export const UnlockPdfClient: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUnlocking, setIsUnlocking] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [unlockedResult, setUnlockedResult] = useState<{
    blob: Blob;
    url: string;
    pageCount: number;
    unlockedType: "permissions" | "password";
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const processPdfFile = async (file: File) => {
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      toast.error("Please upload a valid PDF file.");
      return;
    }

    if (unlockedResult?.url) URL.revokeObjectURL(unlockedResult.url);
    setSelectedFile(file);
    setUnlockedResult(null);
    setErrorMessage(null);
    setIsUnlocking(true);

    const visitorId =
      typeof window !== "undefined"
        ? localStorage.getItem("buno_visitor_id") || "anonymous"
        : "anonymous";
    fetch("/api/analytics/tool", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tool: "pdf-password-remover", status: "started", visitorId }),
    }).catch(() => {});

    const toastId = toast.loading("Unlocking PDF automatically...");

    try {
      const res = await unlockPdfDocument(file);
      const url = URL.createObjectURL(res.unlockedBlob);
      setUnlockedResult({
        blob: res.unlockedBlob,
        url,
        pageCount: res.pageCount,
        unlockedType: res.unlockedType,
      });
      toast.success("PDF unlocked successfully!", { id: toastId });
      fetch("/api/analytics/tool", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tool: "pdf-password-remover",
          status: "completed",
          visitorId,
          metadata: { pages: res.pageCount },
        }),
      }).catch(() => {});
    } catch (err: any) {
      fetch("/api/analytics/tool", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tool: "pdf-password-remover", status: "failed", visitorId }),
      }).catch(() => {});
      console.error("Unlock error:", err);
      const msg =
        err?.message || "Could not unlock this PDF file. Please try another document.";
      setErrorMessage(msg);
      toast.error(msg, { id: toastId });
    } finally {
      setIsUnlocking(false);
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    await processPdfFile(file);
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      await processPdfFile(file);
    }
  };

  const handleDownload = () => {
    if (!unlockedResult || !selectedFile) return;
    const a = document.createElement("a");
    a.href = unlockedResult.url;
    const originalName = selectedFile.name.replace(/\.pdf$/i, "");
    a.download = `${originalName}-unlocked.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleReset = () => {
    if (unlockedResult?.url) URL.revokeObjectURL(unlockedResult.url);
    setUnlockedResult(null);
    setSelectedFile(null);
    setErrorMessage(null);
    setIsUnlocking(false);
  };

  return (
    <ToolsLayout
      title="PDF Password Remover"
      subtitle="Upload a protected PDF and automatically strip restrictions & locks with 100% in-browser privacy."
      activeTool="unlock"
    >
      <div className="space-y-6">
        {/* Hidden shared file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf,.pdf"
          onChange={handleFileSelect}
          className="hidden"
        />

        {/* Upload Zone */}
        {!selectedFile && !unlockedResult && (
          <div
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-2xl p-8 sm:p-12 text-center cursor-pointer transition-all group shadow-subtle space-y-4 ${
              isDragging
                ? "border-[#E06D38] bg-[#FFF7ED]"
                : "border-[#CBD5E1] hover:border-[#E06D38] bg-white hover:bg-[#FFF7ED]/30"
            }`}
          >
            <div className="w-16 h-16 rounded-2xl bg-orange-50 text-[#E06D38] flex items-center justify-center mx-auto group-hover:scale-105 transition-transform">
              <Unlock className="w-8 h-8" />
            </div>

            <div>
              <h3 className="font-serif font-bold text-base sm:text-lg text-[#202124]">
                Drop or select a PDF to unlock instantly
              </h3>
              <p className="text-xs text-[#70757A] mt-1 max-w-sm mx-auto">
                No password form needed — security locks and restrictions are removed automatically as soon as you upload.
              </p>
            </div>

            <div className="pt-2">
              <span className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] bg-[#E06D38] hover:bg-[#C95B2A] text-white text-xs font-semibold rounded-xl shadow-xs transition-colors">
                <Upload className="w-4 h-4" />
                Select PDF File
              </span>
            </div>
          </div>
        )}

        {/* Automatic Processing State */}
        {selectedFile && isUnlocking && !unlockedResult && (
          <div className="bg-white rounded-2xl border border-[#E8E8E5] p-6 sm:p-8 shadow-subtle text-center space-y-4 max-w-lg mx-auto">
            <div className="w-14 h-14 rounded-2xl bg-orange-50 text-[#E06D38] flex items-center justify-center mx-auto">
              <Loader2 className="w-7 h-7 animate-spin" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-base text-[#202124]">
                Unlocking PDF...
              </h3>
              <p className="text-xs text-[#70757A] mt-1 truncate max-w-xs mx-auto">
                {selectedFile.name}
              </p>
            </div>
          </div>
        )}

        {/* Error State (e.g., strong user open-password encryption) */}
        {selectedFile && !isUnlocking && errorMessage && !unlockedResult && (
          <div className="bg-white rounded-2xl border border-red-200 p-6 sm:p-8 shadow-subtle text-center space-y-4 max-w-lg mx-auto animate-in fade-in zoom-in-95">
            <div className="w-14 h-14 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto">
              <AlertCircle className="w-7 h-7" />
            </div>

            <div className="space-y-1.5">
              <h3 className="font-serif font-bold text-base text-[#202124]">
                Could Not Unlock File Automatically
              </h3>
              <p className="text-xs text-[#70757A] max-w-sm mx-auto leading-relaxed">
                {errorMessage}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#E06D38] hover:bg-[#C95B2A] text-white text-xs font-semibold rounded-xl shadow-xs transition-colors"
              >
                <Upload className="w-4 h-4" />
                <span>Try Another PDF</span>
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#FAFAF8] hover:bg-[#F0F0EE] text-[#202124] text-xs font-semibold rounded-xl border border-[#E8E8E5] transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Reset</span>
              </button>
            </div>
          </div>
        )}

        {/* Unlocked Success State */}
        {unlockedResult && selectedFile && (
          <div className="bg-white rounded-2xl border border-[#E8E8E5] p-6 sm:p-8 shadow-subtle text-center space-y-5 animate-in fade-in zoom-in-95 max-w-lg mx-auto">
            <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto shadow-xs">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="space-y-1.5">
              <h3 className="font-serif font-bold text-lg text-[#202124]">
                PDF Unlocked Successfully!
              </h3>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FAFAF8] border border-[#E8E8E5] text-[11px] text-[#5F6368] max-w-full">
                <FileText className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span className="truncate">{selectedFile.name}</span>
                <span className="shrink-0 font-mono">({unlockedResult.pageCount} {unlockedResult.pageCount === 1 ? "page" : "pages"})</span>
              </div>
              <p className="text-xs text-[#70757A] max-w-sm mx-auto">
                All security locks and restrictions have been permanently removed. Your PDF is ready to download.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleDownload}
                className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl shadow-sm transition-all"
              >
                <Download className="w-4 h-4" />
                <span>Download Unlocked PDF</span>
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#FAFAF8] hover:bg-[#F0F0EE] text-[#202124] text-xs font-semibold rounded-xl border border-[#E8E8E5] transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Unlock Another</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </ToolsLayout>
  );
};

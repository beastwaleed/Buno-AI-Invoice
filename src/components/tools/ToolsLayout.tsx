"use client";

import React from "react";
import {
  FileStack,
  Unlock,
  FileEdit,
  Image as ImageIcon,
  ShieldCheck,
} from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

interface ToolsLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle: string;
  activeTool?: "merge" | "unlock" | "edit" | "image" | "hub";
  wide?: boolean;
  hideHeader?: boolean;
}

export const PDF_TOOLS = [
  {
    id: "merge",
    name: "Merge PDFs",
    href: "/tools/merge-pdf",
    icon: FileStack,
    color: "#4468E8",
    desc: "Combine multiple PDF files into one clean document with custom order.",
  },
  {
    id: "unlock",
    name: "Password Remover",
    href: "/tools/pdf-password-remover",
    icon: Unlock,
    color: "#E06D38",
    desc: "Remove passwords and printing/copying restrictions permanently.",
  },
  {
    id: "edit",
    name: "PDF Editor",
    href: "/tools/pdf-editor",
    icon: FileEdit,
    color: "#10B981",
    desc: "Add text, annotations, signatures, drawings, and rotate/delete pages.",
  },
  {
    id: "image",
    name: "Image to PDF",
    href: "/tools/image-to-pdf",
    icon: ImageIcon,
    color: "#8B5CF6",
    desc: "Convert JPG, PNG, WebP images to high-quality PDF with custom margins.",
  },
];

export const ToolsLayout: React.FC<ToolsLayoutProps> = ({
  children,
  title,
  subtitle,
  hideHeader = false,
  wide = false,
}) => {
  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#202124] flex flex-col font-sans selection:bg-[#4468E8]/10 selection:text-[#4468E8]">
      <SiteHeader />

      {/* Main Tool Container */}
      <main
        id="main-content"
        className={`flex-1 w-full mx-auto ${
          wide
            ? "max-w-[1600px] px-2.5 sm:px-4 lg:px-6 py-3 sm:py-4 space-y-4"
            : "max-w-5xl px-3.5 sm:px-6 py-5 sm:py-10 space-y-6"
        }`}
      >
        {/* Title Header with Security Badges */}
        {!hideHeader && (
          <div className="text-center space-y-2 max-w-2xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200/60 text-emerald-800 text-[11px] font-medium shadow-2xs">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>100% Client-Side • Private &amp; Secure • No Sign-Up Needed</span>
            </div>

            <h1 className="font-serif font-bold text-2xl sm:text-3xl text-[#202124] tracking-tight">
              {title}
            </h1>
            <p className="text-xs sm:text-sm text-[#70757A] leading-relaxed">
              {subtitle}
            </p>
          </div>
        )}

        {/* Tool Content Rendered Here */}
        {children}
      </main>

      <SiteFooter />
    </div>
  );
};

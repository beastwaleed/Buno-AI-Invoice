import React from "react";
import { Metadata } from "next";
import { ToolsHubClient } from "@/components/tools/ToolsHubClient";

export const metadata: Metadata = {
  title: "Free PDF Tools Online | Merge, Unlock, Edit & Convert PDFs | Buno",
  description:
    "Free online PDF tools that run in your browser. Merge PDFs, remove PDF passwords, edit PDFs, and convert images to PDF. No upload, no sign-up, no watermarks.",
  keywords: [
    "free pdf tools",
    "online pdf tools",
    "merge pdf",
    "pdf password remover",
    "pdf editor online",
    "image to pdf",
    "pdf utilities",
  ],
  alternates: { canonical: "/tools" },
  openGraph: {
    title: "Free PDF Tools Online | Buno",
    description:
      "Merge, unlock, edit and convert PDFs in your browser. 100% private, no upload.",
    url: "/tools",
    type: "website",
  },
};

export default function ToolsHubPage() {
  return (
    <>
      <ToolsHubClient />
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-8 text-[#202124]">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
          Free PDF tools that keep your files private
        </h2>
        <p className="text-sm sm:text-base text-[#5F6368] leading-relaxed">
          Buno offers a set of free PDF tools that work directly in your browser. Your
          files never leave your device. There is no upload, no account, and no
          watermark. You can merge PDFs, remove passwords and restrictions, edit
          pages, and turn images into a PDF. All four tools are free to use as many
          times as you need.
        </p>
        <h3 className="text-xl font-semibold">Which PDF tool should you use?</h3>
        <ul className="list-disc pl-5 space-y-2 text-sm text-[#5F6368]">
          <li>
            <strong>Merge PDFs</strong> when you need to combine several PDF files into
            one document. You can reorder the files before merging.
          </li>
          <li>
            <strong>PDF Password Remover</strong> when a PDF is locked and you want to
            remove its open password or its print, copy and edit restrictions.
          </li>
          <li>
            <strong>PDF Editor</strong> when you need to add text, drawings,
            signatures, or stamps, and to rotate or delete pages.
          </li>
          <li>
            <strong>Image to PDF</strong> when you want to turn JPG, PNG or WebP
            images into a single PDF document.
          </li>
        </ul>
        <h3 className="text-xl font-semibold">Why use browser-based PDF tools?</h3>
        <p className="text-sm sm:text-base text-[#5F6368] leading-relaxed">
          Many online PDF tools upload your files to a remote server. That can be a
          privacy risk, especially for contracts, invoices, ID cards, and medical
          documents. Buno processes every file locally using JavaScript and
          WebAssembly. Nothing is sent to any server. The tools also work offline once
          the page has loaded.
        </p>
        <h3 className="text-xl font-semibold">Frequently asked questions</h3>
        <div className="space-y-4">
          <div>
            <p className="font-semibold text-sm">Are these PDF tools really free?</p>
            <p className="text-sm text-[#5F6368]">
              Yes. All four tools are free with no limits and no hidden fees.
            </p>
          </div>
          <div>
            <p className="font-semibold text-sm">Do I need to create an account?</p>
            <p className="text-sm text-[#5F6368]">
              No. You can use every tool without signing up.
            </p>
          </div>
          <div>
            <p className="font-semibold text-sm">Is my data safe?</p>
            <p className="text-sm text-[#5F6368]">
              Yes. Files are processed only in your browser and are never uploaded.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}

import React from "react";
import { Metadata } from "next";
import { MergePdfClient } from "@/components/tools/MergePdfClient";

export const metadata: Metadata = {
  title: "Merge PDF Files Free Online | Combine PDFs in Your Browser | Buno",
  description:
    "Merge multiple PDF files into one document online for free. Reorder pages, combine PDFs in your browser with no upload, no sign-up, and no watermarks.",
  keywords: [
    "merge pdf",
    "combine pdf files",
    "join pdfs online",
    "pdf merger free",
    "merge pdf online",
    "combine multiple pdfs",
  ],
  alternates: { canonical: "/tools/merge-pdf" },
  openGraph: {
    title: "Merge PDF Files Free Online | Buno",
    description:
      "Combine multiple PDFs into one document. Reorder pages. 100% in-browser, no upload.",
    url: "/tools/merge-pdf",
    type: "website",
  },
};

export default function MergePdfPage() {
  return (
    <>
      <MergePdfClient />
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-8 text-[#202124]">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
          How to merge PDF files online for free
        </h2>
        <p className="text-sm sm:text-base text-[#5F6368] leading-relaxed">
          Merging PDFs means combining two or more separate PDF files into a single
          PDF document. This is useful when you want to send one file instead of many,
          or when you need to keep pages in a set order. With Buno you can merge PDFs
          directly in your browser. You do not upload anything. You do not create an
          account. You do not pay.
        </p>
        <h3 className="text-xl font-semibold">Steps to merge PDFs</h3>
        <ol className="list-decimal pl-5 space-y-2 text-sm text-[#5F6368]">
          <li>Open the merge PDF tool on this page.</li>
          <li>Click to select, or drag and drop, the PDF files you want to combine.</li>
          <li>Drag the files to change their order. The first file becomes the first pages.</li>
          <li>Click merge. The tool builds one PDF with all pages in your chosen order.</li>
          <li>Download the merged PDF to your device.</li>
        </ol>
        <h3 className="text-xl font-semibold">When to merge PDFs</h3>
        <ul className="list-disc pl-5 space-y-2 text-sm text-[#5F6368]">
          <li>Combine a cover letter and a resume into one PDF.</li>
          <li>Join several scanned pages into one document.</li>
          <li>Merge monthly reports into a single yearly report.</li>
          <li>Combine invoices and receipts for one expense claim.</li>
        </ul>
        <h3 className="text-xl font-semibold">Why use an in-browser PDF merger?</h3>
        <p className="text-sm sm:text-base text-[#5F6368] leading-relaxed">
          Many PDF merger websites upload your files to their servers. That can be a
          privacy risk for personal or business documents. Buno merges PDFs locally in
          your browser using JavaScript. Your files stay on your device. The tool also
          keeps the original quality of each page.
        </p>
        <h3 className="text-xl font-semibold">Frequently asked questions</h3>
        <div className="space-y-4">
          <div>
            <p className="font-semibold text-sm">How many PDFs can I merge at once?</p>
            <p className="text-sm text-[#5F6368]">
              You can merge many PDF files in one go. The limit depends on your device
              memory.
            </p>
          </div>
          <div>
            <p className="font-semibold text-sm">Will the merged PDF have a watermark?</p>
            <p className="text-sm text-[#5F6368]">
              No. The output PDF has no watermark and no branding.
            </p>
          </div>
          <div>
            <p className="font-semibold text-sm">Does merging reduce PDF quality?</p>
            <p className="text-sm text-[#5F6368]">
              No. The pages are copied as-is, so quality stays the same.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}

import React from "react";
import { Metadata } from "next";
import dynamic from "next/dynamic";

const PdfEditorClient = dynamic(
  () => import("@/components/tools/PdfEditorClient").then((m) => m.PdfEditorClient),
  {
    ssr: false,
    loading: () => (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-500 font-medium">Loading PDF Editor...</p>
        </div>
      </div>
    ),
  }
);

export const metadata: Metadata = {
  title: "Free Online PDF Editor | Annotate, Sign & Edit PDFs | Buno",
  description:
    "Edit PDFs in your browser for free. Add text, drawings, signatures, stamps, and rotate or delete pages. No upload, no sign-up.",
  keywords: [
    "pdf editor online",
    "free pdf editor",
    "edit pdf in browser",
    "annotate pdf",
    "sign pdf online",
    "add text to pdf",
    "rotate pdf pages",
  ],
  alternates: { canonical: "/tools/pdf-editor" },
  openGraph: {
    title: "Free Online PDF Editor | Buno",
    description:
      "Annotate, sign and edit PDFs directly in your browser. No upload, no sign-up.",
    url: "/tools/pdf-editor",
    type: "website",
  },
};

export default function PdfEditorPage() {
  return (
    <>
      <PdfEditorClient />
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-8 text-[#202124]">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
          How to edit a PDF online for free
        </h2>
        <p className="text-sm sm:text-base text-[#5F6368] leading-relaxed">
          The Buno PDF Editor lets you change a PDF without installing software. You
          can add text anywhere on a page, draw freehand notes, highlight areas, add a
          signature, stamp a page, and rotate or delete pages. All edits are done in
          your browser. Your file is not uploaded to any server.
        </p>
        <h3 className="text-xl font-semibold">What you can do</h3>
        <ul className="list-disc pl-5 space-y-2 text-sm text-[#5F6368]">
          <li>Add text boxes with custom font size and color.</li>
          <li>Draw freehand with a pen or highlighter.</li>
          <li>Add a digital signature or a stamp image.</li>
          <li>Rotate a page left or right.</li>
          <li>Delete unwanted pages.</li>
          <li>Download the edited PDF.</li>
        </ul>
        <h3 className="text-xl font-semibold">Steps to edit a PDF</h3>
        <ol className="list-decimal pl-5 space-y-2 text-sm text-[#5F6368]">
          <li>Open the PDF editor on this page.</li>
          <li>Load your PDF file from your device.</li>
          <li>Choose a tool from the toolbar: text, pen, signature, or page tools.</li>
          <li>Click on the page where you want to add content.</li>
          <li>When you are done, download the edited PDF.</li>
        </ol>
        <h3 className="text-xl font-semibold">When to use an online PDF editor</h3>
        <ul className="list-disc pl-5 space-y-2 text-sm text-[#5F6368]">
          <li>Fill in a form that is not a fillable form.</li>
          <li>Add your signature to a contract.</li>
          <li>Mark up a document for review.</li>
          <li>Fix a page orientation mistake.</li>
          <li>Remove a blank or unwanted page.</li>
        </ul>
        <h3 className="text-xl font-semibold">Privacy and safety</h3>
        <p className="text-sm sm:text-base text-[#5F6368] leading-relaxed">
          Many online PDF editors upload your file to a remote server. That is risky
          for private documents. Buno edits PDFs locally in your browser. Your file
          stays on your device.
        </p>
        <h3 className="text-xl font-semibold">Frequently asked questions</h3>
        <div className="space-y-4">
          <div>
            <p className="font-semibold text-sm">Is the PDF editor free?</p>
            <p className="text-sm text-[#5F6368]">
              Yes. There is no cost and no usage limit.
            </p>
          </div>
          <div>
            <p className="font-semibold text-sm">Do I need to create an account?</p>
            <p className="text-sm text-[#5F6368]">
              No. You can edit PDFs without signing up.
            </p>
          </div>
          <div>
            <p className="font-semibold text-sm">Will my edits be saved automatically?</p>
            <p className="text-sm text-[#5F6368]">
              No. Click download to save the edited PDF to your device.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}

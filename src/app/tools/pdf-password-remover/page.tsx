import React from "react";
import { Metadata } from "next";
import dynamic from "next/dynamic";

const UnlockPdfClient = dynamic(
  () => import("@/components/tools/UnlockPdfClient").then((m) => m.UnlockPdfClient),
  {
    ssr: false,
    loading: () => (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-500 font-medium">Loading PDF Unlocker...</p>
        </div>
      </div>
    ),
  }
);

export const metadata: Metadata = {
  title: "PDF Password Remover Free | Unlock PDF Online | Buno",
  description:
    "Remove passwords and restrictions from PDF files for free. Unlock PDFs in your browser. No upload, no sign-up, no watermarks.",
  keywords: [
    "pdf password remover",
    "unlock pdf",
    "remove pdf password",
    "pdf unlocker free",
    "remove pdf restrictions",
    "decrypt pdf",
  ],
  alternates: { canonical: "/tools/pdf-password-remover" },
  openGraph: {
    title: "PDF Password Remover Free | Buno",
    description:
      "Unlock password-protected PDFs and remove print, copy and edit restrictions. 100% in-browser.",
    url: "/tools/pdf-password-remover",
    type: "website",
  },
};

export default function UnlockPdfPage() {
  return (
    <>
      <UnlockPdfClient />
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-8 text-[#202124]">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
          How to remove a password from a PDF for free
        </h2>
        <p className="text-sm sm:text-base text-[#5F6368] leading-relaxed">
          A PDF password can stop you from opening, printing, copying, or editing a
          file. The PDF Password Remover from Buno removes the permission
          restrictions that block printing, copying, and editing. It does this
          automatically, without asking for a password. Everything happens in your
          browser. Your file is not uploaded to any server.
        </p>
        <h3 className="text-xl font-semibold">Two kinds of PDF protection</h3>
        <ul className="list-disc pl-5 space-y-2 text-sm text-[#5F6368]">
          <li>
            <strong>Open password:</strong> you must enter a password before the PDF
            opens.
          </li>
          <li>
            <strong>Permission password:</strong> the PDF opens, but you cannot print,
            copy text, or edit it.
          </li>
        </ul>
        <h3 className="text-xl font-semibold">Steps to unlock a PDF</h3>
        <ol className="list-decimal pl-5 space-y-2 text-sm text-[#5F6368]">
          <li>Open the PDF password remover on this page.</li>
          <li>Choose the locked PDF file from your device.</li>
          <li>The tool checks the file and removes print, copy and edit restrictions automatically.</li>
          <li>Wait for the new PDF, then download it.</li>
          <li>Download the unlocked PDF.</li>
        </ol>
        <h3 className="text-xl font-semibold">When to use a PDF unlocker</h3>
        <ul className="list-disc pl-5 space-y-2 text-sm text-[#5F6368]">
          <li>You forgot the password on your own PDF.</li>
          <li>You need to print a PDF that blocks printing.</li>
          <li>You need to copy text from a locked PDF.</li>
          <li>You want to edit a PDF that blocks editing.</li>
        </ul>
        <h3 className="text-xl font-semibold">Privacy and safety</h3>
        <p className="text-sm sm:text-base text-[#5F6368] leading-relaxed">
          Many online unlock tools ask you to upload your file. That is risky for
          private documents. Buno unlocks PDFs locally in your browser. Your file
          never leaves your device.
        </p>
        <h3 className="text-xl font-semibold">Frequently asked questions</h3>
        <div className="space-y-4">
          <div>
            <p className="font-semibold text-sm">Can I unlock a PDF without the password?</p>
            <p className="text-sm text-[#5F6368]">
              Yes, when the PDF only blocks printing, copying or editing. Buno removes
              those restrictions automatically. If a PDF needs a password to open,
              you must know that password. No tool can open it without the password.
            </p>
          </div>
          <div>
            <p className="font-semibold text-sm">Does unlocking change the PDF content?</p>
            <p className="text-sm text-[#5F6368]">
              No. Only the protection is removed. The pages stay the same.
            </p>
          </div>
          <div>
            <p className="font-semibold text-sm">Is the unlocked PDF watermarked?</p>
            <p className="text-sm text-[#5F6368]">
              No. The output has no watermark.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}

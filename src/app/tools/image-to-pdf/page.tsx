import React from "react";
import { Metadata } from "next";
import { ImageToPdfClient } from "@/components/tools/ImageToPdfClient";

export const metadata: Metadata = {
  title: "Convert Images to PDF Free | JPG, PNG, WebP to PDF | Buno",
  description:
    "Convert multiple JPG, PNG, or WebP images into a high-quality multi-page PDF document with custom margins and orientations. Free, in-browser.",
  keywords: [
    "image to pdf",
    "jpg to pdf",
    "png to pdf",
    "convert image to pdf",
    "photos to pdf",
    "webp to pdf",
  ],
  alternates: { canonical: "/tools/image-to-pdf" },
  openGraph: {
    title: "Convert Images to PDF Free | Buno",
    description:
      "Turn JPG, PNG and WebP images into a multi-page PDF with custom margins and orientation. 100% in-browser.",
    url: "/tools/image-to-pdf",
    type: "website",
  },
};

export default function ImageToPdfPage() {
  return (
    <>
      <ImageToPdfClient />
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-8 text-[#202124]">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
          How to convert images to PDF for free
        </h2>
        <p className="text-sm sm:text-base text-[#5F6368] leading-relaxed">
          The Buno Image to PDF tool turns one or more images into a single PDF
          document. It supports JPG, PNG, WebP and GIF. You can set the page size,
          orientation, and margins. All processing happens in your browser. Your
          images are not uploaded to any server.
        </p>
        <h3 className="text-xl font-semibold">Steps to convert images to PDF</h3>
        <ol className="list-decimal pl-5 space-y-2 text-sm text-[#5F6368]">
          <li>Open the image to PDF tool on this page.</li>
          <li>Select or drag and drop your images.</li>
          <li>Reorder the images if needed.</li>
          <li>Choose page size, orientation, and margins.</li>
          <li>Click convert. Then download the PDF.</li>
        </ol>
        <h3 className="text-xl font-semibold">When to convert images to PDF</h3>
        <ul className="list-disc pl-5 space-y-2 text-sm text-[#5F6368]">
          <li>Turn scanned receipts into one PDF.</li>
          <li>Combine photos into a single document to share.</li>
          <li>Create a PDF portfolio from images.</li>
          <li>Send images in a format that every device can open.</li>
        </ul>
        <h3 className="text-xl font-semibold">Privacy and safety</h3>
        <p className="text-sm sm:text-base text-[#5F6368] leading-relaxed">
          Many image to PDF websites upload your photos to a server. That is risky for
          private images. Buno converts images to PDF locally in your browser. Your
          photos stay on your device.
        </p>
        <h3 className="text-xl font-semibold">Frequently asked questions</h3>
        <div className="space-y-4">
          <div>
            <p className="font-semibold text-sm">Which image formats are supported?</p>
            <p className="text-sm text-[#5F6368]">
              JPG, PNG, WebP and GIF are supported.
            </p>
          </div>
          <div>
            <p className="font-semibold text-sm">Can I convert many images at once?</p>
            <p className="text-sm text-[#5F6368]">
              Yes. You can add many images and convert them into one multi-page PDF.
            </p>
          </div>
          <div>
            <p className="font-semibold text-sm">Is there a watermark?</p>
            <p className="text-sm text-[#5F6368]">
              No. The output PDF has no watermark.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}

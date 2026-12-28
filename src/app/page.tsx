import React from "react";
import type { Metadata } from "next";
import { LandingPageClient } from "@/components/landing/LandingPageClient";
import { getSiteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Buno — Free Invoice Generator & PDF Tools",
  description:
    "Create professional invoices free in your browser. Multi-currency totals, 12 invoice templates, AI invoice prompts in English, Urdu, Hindi and Arabic, PDF/PNG export, plus free PDF tools.",
  keywords: [
    "free invoice generator",
    "AI invoice generator",
    "online invoice maker",
    "invoice template",
    "PDF invoice",
    "free PDF tools",
    "merge PDF",
    "edit PDF",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "Buno",
    title: "Buno — Free Invoice Generator & PDF Tools",
    description:
      "Create professional invoices free in your browser. 12 templates, AI prompts in 4 languages, PDF export, and free PDF tools.",
    url: "/",
  },
  twitter: {
    card: "summary",
    title: "Buno — Free Invoice Generator & PDF Tools",
    description:
      "Create professional invoices free in your browser. 12 templates, AI prompts, PDF export, and free PDF tools.",
  },
};

export default function LandingPage() {
  const siteUrl = getSiteUrl();
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: "Buno",
        url: siteUrl,
        description:
          "Free online invoice generator with AI prompts and PDF tools.",
      },
      {
        "@type": "SoftwareApplication",
        name: "Buno",
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        url: siteUrl,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [
          "12 invoice templates",
          "AI prompt to invoice",
          "PDF, PNG and JPEG export",
          "Multi-currency totals",
          "Customer directory",
          "Free PDF tools",
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <LandingPageClient />
    </>
  );
}

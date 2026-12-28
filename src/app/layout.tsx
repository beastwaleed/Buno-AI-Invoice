import type { Metadata, Viewport } from "next";
import NextTopLoader from "nextjs-toploader";
import { QueryProvider } from "@/providers/QueryProvider";
import { MobileToaster } from "@/components/ui/MobileToaster";
import { AnalyticsTracker } from "@/components/analytics/AnalyticsTracker";
import { getSiteUrl } from "@/lib/site";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  alternates: {
    canonical: "/",
  },
  title: "Buno — Free Invoice Generator & PDF Tools",
  description:
    "Create professional invoices free. 12 templates, multi-currency totals, PDF export, plus free PDF tools like merge, unlock, edit and image to PDF.",
  applicationName: "Buno",
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  openGraph: {
    type: "website",
    siteName: "Buno",
    title: "Buno — Free Invoice Generator & PDF Tools",
    description:
      "Create professional invoices free. 12 templates, multi-currency totals, PDF export, plus free PDF tools.",
    url: "/",
  },
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    apple: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <meta name="google-site-verification" content="DByFX9qsMQgj89QIR7Y1A1klih2CjFebJ8euZtVgyyM" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/favicon.svg" />
        <script async src="https://www.googletagmanager.com/gtag/js?id=G-KCPH9MTDGR"></script>
        <script
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', 'G-KCPH9MTDGR');`,
          }}
        />
      </head>
      <body className="min-h-screen bg-[#FAFAF8] text-[#202124] antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100000] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#0F172A] focus:text-white focus:text-xs focus:font-semibold focus:shadow-lg"
        >
          Skip to main content
        </a>
        <NextTopLoader
          color="#4468E8"
          initialPosition={0.12}
          crawlSpeed={200}
          height={3}
          crawl={true}
          showSpinner={false}
          easing="ease"
          speed={220}
          shadow="0 0 10px #4468E8,0 0 5px #4468E8"
          zIndex={99999}
        />
        <QueryProvider>
          {children}
        </QueryProvider>
        <MobileToaster />
        <AnalyticsTracker />
      </body>
    </html>
  );
}

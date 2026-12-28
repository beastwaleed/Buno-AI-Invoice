import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create Account | Buno",
  description: "Create a free Buno account to start making professional invoices.",
  robots: { index: true, follow: true },
};

export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return children;
}

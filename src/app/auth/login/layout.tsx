import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign In | Buno",
  description: "Sign in to your Buno account to create and manage invoices.",
  robots: { index: false, follow: false },
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Reset Password | Buno",
  description: "Reset your Buno account password using a secure email link.",
  robots: { index: false, follow: false },
};

export default function ForgotPasswordLayout({ children }: { children: React.ReactNode }) {
  return children;
}

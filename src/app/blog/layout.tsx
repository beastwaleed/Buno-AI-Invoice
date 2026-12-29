import Link from "next/link";
import { BunoLogo } from "@/components/ui/BunoLogo";

export default function BlogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#202124] flex flex-col">
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-[#E8E8E5]">
        <div className="max-w-5xl mx-auto px-5 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2 focus:outline-none">
            <BunoLogo size="sm" />
          </Link>
          <nav className="flex items-center gap-1 text-sm">
            <Link
              href="/tools"
              className="hidden sm:inline-flex px-3 py-1.5 rounded-lg text-[#5F6368] hover:text-[#202124] hover:bg-[#FAFAF8] transition-colors"
            >
              Tools
            </Link>
            <Link
              href="/blog"
              className="px-3 py-1.5 rounded-lg bg-[#F5F5F3] text-[#202124] font-semibold"
            >
              Blog
            </Link>
            <Link
              href="/invoices/new"
              className="ml-2 px-4 py-2 text-xs font-semibold text-white bg-[#0F172A] hover:bg-black rounded-xl transition-colors"
            >
              Create Invoice
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-[#E8E8E5] py-8 text-center text-xs text-[#9AA0A6]">
        © {new Date().getFullYear()} Buno
      </footer>
    </div>
  );
}

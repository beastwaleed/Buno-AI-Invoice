"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { BunoLogo } from "@/components/ui/BunoLogo";

const NAV_LINKS = [
  { label: "PDF Tools", href: "/tools" },
  { label: "Blog", href: "/blog" },
];

export const SiteHeader: React.FC = () => {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-[#E8E8E5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2 focus:outline-none" onClick={() => setOpen(false)}>
          <BunoLogo size="sm" />
        </Link>

        <nav className="hidden md:flex items-center gap-1 text-sm" aria-label="Main navigation">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href || pathname.startsWith(link.href + "/");
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3 py-1.5 rounded-lg transition-colors ${
                  active
                    ? "bg-[#F5F5F3] text-[#202124] font-semibold"
                    : "text-[#5F6368] hover:text-[#202124] hover:bg-[#FAFAF8]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          <Link
            href="/auth/login"
            className="px-3 py-1.5 rounded-lg text-[#5F6368] hover:text-[#202124] hover:bg-[#FAFAF8] transition-colors"
          >
            Sign In
          </Link>
          <Link
            href="/invoices/new"
            className="ml-2 inline-flex items-center px-4 py-2 text-xs font-semibold text-white bg-[#0F172A] hover:bg-black rounded-xl transition-colors"
          >
            Create Invoice
          </Link>
        </nav>

        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
          className="md:hidden min-w-[44px] min-h-[44px] flex items-center justify-center text-[#5F6368] hover:text-[#202124] hover:bg-[#F5F5F3] rounded-xl transition-colors"
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-[#E8E8E5] bg-white px-4 py-3 space-y-1">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href || pathname.startsWith(link.href + "/");
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={`block px-3 py-2.5 rounded-lg text-sm transition-colors ${
                  active
                    ? "bg-[#F5F5F3] text-[#202124] font-semibold"
                    : "text-[#5F6368] hover:bg-[#FAFAF8] hover:text-[#202124]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          <Link
            href="/auth/login"
            onClick={() => setOpen(false)}
            className="block px-3 py-2.5 rounded-lg text-sm text-[#5F6368] hover:bg-[#FAFAF8] hover:text-[#202124] transition-colors"
          >
            Sign In
          </Link>
          <Link
            href="/invoices/new"
            onClick={() => setOpen(false)}
            className="mt-2 flex items-center justify-center min-h-[44px] px-4 py-2 text-sm font-semibold text-white bg-[#0F172A] hover:bg-black rounded-xl transition-colors"
          >
            Create Invoice
          </Link>
        </div>
      )}
    </header>
  );
};

export default SiteHeader;

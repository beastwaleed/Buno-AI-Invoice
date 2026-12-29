"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Menu, X } from "lucide-react";
import { BunoLogo } from "@/components/ui/BunoLogo";

export const SiteHeader: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#FAFAF8]/90 backdrop-blur-md border-b border-[#E8E8E5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2 focus:outline-none group">
            <BunoLogo size="sm" />
            <span className="hidden sm:inline-block text-[10px] font-mono font-medium px-2 py-0.5 rounded-md bg-[#F1F3F5] text-[#475569] border border-[#E2E8F0]">
              v2.4 Production
            </span>
          </Link>
        </div>

        <nav className="hidden md:flex items-center gap-7 text-xs font-medium text-[#64748B]">
          <Link href="/#templates" className="hover:text-[#0F172A] transition-colors">
            Templates (12)
          </Link>
          <Link href="/#pdf-tools" className="hover:text-[#0F172A] transition-colors flex items-center gap-1">
            <span>PDF Tools</span>
            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-purple-100 text-purple-700 font-bold">
              New
            </span>
          </Link>
          <Link href="/#voice-ai" className="hover:text-[#0F172A] transition-colors">
            Voice Intelligence
          </Link>
          <Link href="/blog" className="hover:text-[#0F172A] transition-colors">
            Blog
          </Link>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/auth/login"
            className="hidden sm:inline-flex px-3.5 py-1.5 text-xs font-medium text-[#475569] hover:text-[#0F172A] transition-colors"
          >
            Sign In
          </Link>
          <Link
            href="/invoices/new"
            className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 text-xs font-semibold text-white bg-[#0F172A] hover:bg-black rounded-lg shadow-2xs transition-all active:scale-[0.98] whitespace-nowrap"
          >
            <span>Create Invoice</span>
            <ArrowRight className="w-3 h-3 hidden xs:inline-block" />
          </Link>
          {/* Mobile Hamburger Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-expanded={mobileMenuOpen}
            className="md:hidden min-w-[44px] min-h-[44px] flex items-center justify-center text-[#475569] hover:text-[#0F172A] hover:bg-[#F1F3F5] rounded-xl transition-colors focus:outline-none"
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Dropdown Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E8E8E5] bg-[#FAFAF8] px-4 py-3 space-y-3 shadow-lg animate-in slide-in-from-top-2 duration-150">
          <div className="flex flex-col space-y-1 text-xs font-medium text-[#475569]">
            <Link
              href="/#templates"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2.5 rounded-lg hover:bg-white hover:text-[#0F172A] transition-colors flex items-center justify-between"
            >
              <span>Bespoke Templates</span>
              <span className="text-[10px] font-mono text-[#64748B] bg-[#F1F3F5] px-2 py-0.5 rounded border border-[#E2E8F0]">
                12 Systems
              </span>
            </Link>
            <Link
              href="/#pdf-tools"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2.5 rounded-lg hover:bg-white hover:text-[#0F172A] transition-colors flex items-center justify-between bg-purple-50/50 text-purple-900"
            >
              <span className="font-semibold">Free PDF Tools Suite</span>
              <span className="text-[10px] font-mono font-bold text-purple-700 bg-purple-100 px-2 py-0.5 rounded border border-purple-200">
                4 Tools
              </span>
            </Link>
            <Link
              href="/#voice-ai"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2.5 rounded-lg hover:bg-white hover:text-[#0F172A] transition-colors"
            >
              Multilingual Voice AI
            </Link>
            <Link
              href="/blog"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2.5 rounded-lg hover:bg-white hover:text-[#0F172A] transition-colors"
            >
              Blog
            </Link>
          </div>

          <div className="pt-2.5 border-t border-[#E8E8E5] grid grid-cols-2 gap-2">
            <Link
              href="/auth/login"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full min-h-[44px] flex items-center justify-center text-xs font-medium text-[#475569] bg-white border border-[#E2E8F0] rounded-xl hover:bg-[#F8FAFC]"
            >
              Sign In
            </Link>
            <Link
              href="/auth/register"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full min-h-[44px] flex items-center justify-center text-xs font-semibold text-white bg-[#0F172A] rounded-xl hover:bg-black shadow-2xs"
            >
              Register
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};

export default SiteHeader;

import React from "react";
import Link from "next/link";
import { BunoLogo } from "@/components/ui/BunoLogo";

export const SiteFooter: React.FC = () => {
  return (
    <footer className="border-t border-[#E8E8E5] bg-[#FAFAF8] py-14 px-4 sm:px-6 lg:px-8 text-xs text-[#64748B]">
      <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
        <div className="space-y-3">
          <BunoLogo size="sm" showText={true} />
          <p className="text-xs text-[#64748B] leading-relaxed">
            Free invoicing and PDF tools for founders, studios, and agencies. No account needed to start.
          </p>
        </div>

        <div className="space-y-2.5">
          <h4 className="font-semibold text-[#0F172A] text-xs uppercase tracking-wider">
            Product
          </h4>
          <ul className="space-y-1.5">
            <li>
              <Link href="/invoices/new" className="hover:text-[#0F172A] transition-colors">
                Create Invoice
              </Link>
            </li>
            <li>
              <Link href="/templates" className="hover:text-[#0F172A] transition-colors">
                Invoice Templates
              </Link>
            </li>
            <li>
              <Link href="/dashboard" className="hover:text-[#0F172A] transition-colors">
                Dashboard
              </Link>
            </li>
            <li>
              <Link href="/business" className="hover:text-[#0F172A] transition-colors">
                Business Profile
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-2.5">
          <h4 className="font-semibold text-[#0F172A] text-xs uppercase tracking-wider">
            Free PDF Tools
          </h4>
          <ul className="space-y-1.5">
            <li>
              <Link href="/tools/merge-pdf" className="hover:text-[#0F172A] transition-colors">
                Merge PDFs
              </Link>
            </li>
            <li>
              <Link href="/tools/pdf-password-remover" className="hover:text-[#0F172A] transition-colors">
                PDF Password Remover
              </Link>
            </li>
            <li>
              <Link href="/tools/pdf-editor" className="hover:text-[#0F172A] transition-colors">
                PDF Editor
              </Link>
            </li>
            <li>
              <Link href="/tools/image-to-pdf" className="hover:text-[#0F172A] transition-colors">
                Image to PDF
              </Link>
            </li>
            <li>
              <Link href="/tools" className="text-[#4468E8] font-semibold hover:underline">
                All PDF Tools →
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-2.5">
          <h4 className="font-semibold text-[#0F172A] text-xs uppercase tracking-wider">
            Account
          </h4>
          <ul className="space-y-1.5">
            <li>
              <Link href="/auth/login" className="hover:text-[#0F172A] transition-colors">
                Sign In
              </Link>
            </li>
            <li>
              <Link href="/auth/register" className="hover:text-[#0F172A] transition-colors">
                Create Account
              </Link>
            </li>
            <li>
              <Link href="/blog" className="hover:text-[#0F172A] transition-colors">
                Blog
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto pt-8 mt-8 border-t border-[#E8E8E5] flex flex-col sm:flex-row items-center justify-between gap-4 text-[#94A3B8]">
        <p>© {new Date().getFullYear()} Buno AI Invoice Studio. Built by Waleed Afzal.</p>
        <p>PDF tools run in your browser. Files are never uploaded.</p>
      </div>
    </footer>
  );
};

export default SiteFooter;

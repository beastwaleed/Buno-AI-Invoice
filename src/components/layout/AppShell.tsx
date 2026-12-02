"use client";

import React, { useState } from "react";
import { Sidebar } from "./Sidebar";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Sparkles,
  Plus,
  Menu,
  LayoutDashboard,
  FileText,
  Users,
  FileStack,
} from "lucide-react";

interface AppShellProps {
  children: React.ReactNode;
  user?: any;
  title?: string;
  subtitle?: string;
  actionButton?: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  children,
  user,
  title,
  subtitle,
  actionButton,
}) => {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const bottomTabs = [
    { label: "Home", href: "/dashboard", icon: LayoutDashboard, match: "/dashboard" },
    { label: "Invoices", href: "/invoices", icon: FileText, match: "/invoices" },
    { label: "New", href: "/invoices/new", icon: Plus, isPrimary: true, match: "/invoices/new" },
    { label: "Clients", href: "/customers", icon: Users, match: "/customers" },
    { label: "Tools", href: "/tools", icon: FileStack, match: "/tools" },
  ];

  return (
    <div className="flex min-h-screen bg-[#FAFAF8]">
      <Sidebar
        user={user}
        mobileOpen={mobileMenuOpen}
        onMobileClose={() => setMobileMenuOpen(false)}
        hideMobileTrigger
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="h-16 bg-white/95 backdrop-blur-md border-b border-[#E8E8E5] px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sticky top-0 z-30">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
              className="lg:hidden min-w-[42px] min-h-[42px] flex items-center justify-center rounded-xl bg-[#FAFAF8] border border-[#E8E8E5] text-[#202124] hover:bg-[#F5F5F3] shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="min-w-0 pr-1">
              {title && (
                <h1 className="text-base sm:text-lg font-serif font-bold tracking-tight text-[#202124] truncate">
                  {title}
                </h1>
              )}
              {subtitle && (
                <p className="text-xs text-[#70757A] -mt-0.5 truncate hidden sm:block">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              href="/invoices/new?mode=ai"
              aria-label="Create invoice with AI"
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 sm:px-3.5 py-1.5 rounded-xl text-xs font-semibold text-[#4468E8] bg-[#EEF2FF] hover:bg-blue-100 transition-colors border border-blue-200/60"
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden xs:inline">Create with AI</span>
              <span className="xs:hidden">AI</span>
            </Link>

            {actionButton ? (
              actionButton
            ) : (
              <Link
                href="/invoices/new"
                className="hidden sm:inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 text-xs font-medium text-white bg-[#4468E8] hover:bg-[#3455D1] rounded-xl shadow-2xs transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Invoice</span>
              </Link>
            )}
          </div>
        </header>

        {/* Main Content Area with bottom padding for mobile nav bar */}
        <main
          id="main-content"
          className="flex-1 p-3.5 sm:p-6 lg:p-8 pb-24 lg:pb-8 max-w-7xl w-full mx-auto min-w-0"
        >
          {children}
        </main>
      </div>

      {/* Thumb-Friendly Mobile Bottom Navigation Bar (< lg) */}
      <nav
        aria-label="Mobile quick navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#E8E8E5] pb-safe shadow-[0_-4px_20px_rgba(0,0,0,0.04)]"
      >
        <div className="grid grid-cols-5 items-center h-16 px-1.5">
          {bottomTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive =
              tab.href === "/dashboard"
                ? pathname === "/dashboard"
                : tab.href === "/invoices"
                ? pathname === "/invoices"
                : pathname.startsWith(tab.match);

            if (tab.isPrimary) {
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  aria-label="Create new invoice"
                  className="flex flex-col items-center justify-center -mt-3"
                >
                  <span className="w-12 h-11 rounded-2xl bg-[#4468E8] hover:bg-[#3455D1] text-white flex items-center justify-center shadow-md active:scale-95 transition-transform">
                    <Icon className="w-5 h-5" />
                  </span>
                  <span className="text-[10px] font-semibold text-[#4468E8] mt-0.5">
                    {tab.label}
                  </span>
                </Link>
              );
            }

            return (
              <Link
                key={tab.href}
                href={tab.href}
                aria-current={isActive ? "page" : undefined}
                className={`flex flex-col items-center justify-center min-h-[48px] rounded-xl transition-colors ${
                  isActive
                    ? "text-[#4468E8] font-semibold"
                    : "text-[#5F6368] hover:text-[#202124]"
                }`}
              >
                <Icon className="w-5 h-5 mb-0.5" />
                <span className="text-[10px] leading-tight">{tab.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
};

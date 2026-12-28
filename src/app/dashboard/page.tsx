import React from "react";
import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  AlertCircle,
  Plus,
  Sparkles,
  ArrowRight,
  TrendingUp,
  FileText,
  Users,
  FileStack,
  Unlock,
  FileEdit,
  Image as ImageIcon,
} from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";
import { getCurrencySymbol, getCurrencyDetails } from "@/lib/currencies";
import { DashboardCurrencySwitcher } from "@/components/dashboard/DashboardCurrencySwitcher";

export const dynamic = "force-dynamic";


export const metadata: Metadata = {
  title: "Dashboard | Buno",
  robots: { index: false, follow: false },
};
export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/auth/login");
  }

  // Fetch metrics & recent invoices & user settings
  const [invoices, customers, profile, userSettings] = await Promise.all([
    prisma.invoice.findMany({
      where: { userId: user.id },
      include: { customer: true },
      orderBy: { invoiceDate: "desc" },
    }),
    prisma.customer.findMany({
      where: { userId: user.id },
      take: 5,
      orderBy: { createdAt: "desc" },
    }),
    prisma.businessProfile.findUnique({
      where: { userId: user.id },
    }),
    prisma.userSettings.findUnique({
      where: { userId: user.id },
    }),
  ]);

  // Determine user's active billing currency (Profile takes precedence when user configures business)
  const currency =
    profile?.defaultCurrency ||
    userSettings?.currency ||
    (invoices.length > 0 ? invoices[0].currency : "USD");
  const currencySymbol = getCurrencySymbol(currency);
  const currencyDetails = getCurrencyDetails(currency);

  const totalInvoiced = invoices.reduce((sum, inv) => sum + inv.total, 0);
  const totalPaid = invoices.reduce((sum, inv) => sum + inv.amountPaid, 0);
  const outstanding = invoices.reduce((sum, inv) => sum + inv.balanceDue, 0);
  const overdueInvoices = invoices.filter((inv) => inv.status === "overdue");
  const recentInvoices = invoices.slice(0, 6);

  return (
    <AppShell
      user={user}
      title="Financial Dashboard"
      subtitle={`Welcome back, ${user.name}. Overview of your billing performance.`}
    >
      <div className="space-y-8">
        {/* Onboarding Banner for empty accounts */}
        {invoices.length === 0 && (
          <div className="bg-white p-6 rounded-2xl border border-[#E8E8E5] shadow-subtle flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#EEF2FF] text-[#4468E8] uppercase tracking-wider mb-2">
                Getting Started
              </span>
              <h2 className="font-serif font-bold text-lg text-[#202124]">
                Create your first studio invoice in 60 seconds
              </h2>
              <p className="text-xs text-[#70757A] mt-1 max-w-xl">
                Choose from 9 designer templates, add your business logo with custom crop ratios, and let Buno compute tax, discounts, and export crisp PDFs effortlessly.
              </p>
            </div>
            <Link
              href="/invoices/new"
              className="inline-flex items-center justify-center gap-2 w-full sm:w-auto min-h-[44px] px-4 py-2.5 bg-[#4468E8] hover:bg-[#3455D1] text-white rounded-xl text-xs font-medium shadow-xs shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Create First Invoice</span>
            </Link>
          </div>
        )}

        {/* Currency Control & Financial Performance Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2 border-b border-[#F0F0EE]">
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#70757A]">
            <span className="font-semibold uppercase tracking-wider text-[#202124]">
              Financial Performance
            </span>
            <span className="hidden xs:inline">•</span>
            <span className="text-[11px]">
              {currencyDetails.name} ({currencyDetails.symbol})
            </span>
          </div>

          <div className="flex items-center justify-between sm:justify-start gap-2 w-full sm:w-auto">
            <span className="text-xs text-[#70757A] font-medium">Currency:</span>
            <DashboardCurrencySwitcher currentCurrency={currency} />
          </div>
        </div>

        {/* 4 Core Financial Metrics (2x2 compact grid on mobile with full-width numbers) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {/* 1. Total Invoiced */}
          <div className="bg-white p-3.5 sm:p-5 rounded-2xl border border-[#E8E8E5] shadow-subtle flex flex-col justify-between gap-1.5 min-w-0">
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-[10px] sm:text-xs font-semibold text-[#70757A] uppercase tracking-wider truncate">
                Total Invoiced
              </span>
              <div className="w-6 h-6 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-[#FAFAF8] border border-[#E8E8E5] text-[#202124] flex items-center justify-center font-mono font-bold text-[10px] sm:text-sm shadow-2xs shrink-0">
                {currencySymbol}
              </div>
            </div>
            <div>
              <div className="text-[15px] sm:text-2xl font-bold font-mono text-[#202124] break-words leading-tight">
                {formatCurrency(totalInvoiced, currency)}
              </div>
              <span className="text-[10px] sm:text-[11px] text-[#70757A] mt-1 block">
                {invoices.length} lifetime bills
              </span>
            </div>
          </div>

          {/* 2. Amount Paid */}
          <div className="bg-white p-3.5 sm:p-5 rounded-2xl border border-[#E8E8E5] shadow-subtle flex flex-col justify-between gap-1.5 min-w-0">
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-[10px] sm:text-xs font-semibold text-[#70757A] uppercase tracking-wider truncate">
                Collected
              </span>
              <div className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-600 shrink-0">
                <CheckCircle2 className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
              </div>
            </div>
            <div>
              <div className="text-[15px] sm:text-2xl font-bold font-mono text-emerald-600 break-words leading-tight">
                {formatCurrency(totalPaid, currency)}
              </div>
              <span className="text-[10px] sm:text-[11px] text-emerald-700/80 mt-1 block">
                {totalInvoiced > 0
                  ? `${Math.round((totalPaid / totalInvoiced) * 100)}% collected`
                  : "0% collected"}
              </span>
            </div>
          </div>

          {/* 3. Outstanding */}
          <div className="bg-white p-3.5 sm:p-5 rounded-2xl border border-[#E8E8E5] shadow-subtle flex flex-col justify-between gap-1.5 min-w-0">
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-[10px] sm:text-xs font-semibold text-[#70757A] uppercase tracking-wider truncate">
                Outstanding
              </span>
              <div className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-blue-50 border border-blue-100 text-[#4468E8] shrink-0">
                <Clock className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
              </div>
            </div>
            <div>
              <div className="text-[15px] sm:text-2xl font-bold font-mono text-[#4468E8] break-words leading-tight">
                {formatCurrency(outstanding, currency)}
              </div>
              <span className="text-[10px] sm:text-[11px] text-[#70757A] mt-1 block truncate">
                Pending settlement
              </span>
            </div>
          </div>

          {/* 4. Overdue */}
          <div className="bg-white p-3.5 sm:p-5 rounded-2xl border border-[#E8E8E5] shadow-subtle flex flex-col justify-between gap-1.5 min-w-0">
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-[10px] sm:text-xs font-semibold text-[#70757A] uppercase tracking-wider truncate">
                Overdue
              </span>
              <div className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-rose-50 border border-rose-100 text-rose-600 shrink-0">
                <AlertCircle className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
              </div>
            </div>
            <div>
              <div className="text-[15px] sm:text-2xl font-bold font-mono text-rose-600 leading-tight">
                {overdueInvoices.length}
              </div>
              <span className="text-[10px] sm:text-[11px] text-rose-600/80 mt-1 block truncate">
                Needs follow-up
              </span>
            </div>
          </div>
        </div>

        {/* AI Financial Health Banner */}
        <div className="bg-[#FAF9F5] p-5 rounded-2xl border border-[#E8E8E0] shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#4468E8] text-white flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-sm text-[#202124]">
                Buno AI Billing Insights
              </h3>
              <p className="text-xs text-[#70757A] mt-0.5">
                {outstanding > 0
                  ? `You have ${formatCurrency(outstanding, currency)} in receivables across ${
                      invoices.filter((i) => i.balanceDue > 0).length
                    } accounts. Use the AI reminder assistant in Invoice History to write polite follow-ups.`
                  : "All client balances are up to date! Great cash-flow management."}
              </p>
            </div>
          </div>

          <Link
            href="/invoices"
            className="text-xs font-medium text-[#4468E8] hover:underline flex items-center gap-1 shrink-0"
          >
            <span>Review Overdue Accounts</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Split Grid: Recent Invoices (Left) & Quick Actions / Customers (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Recent Invoices Table / Mobile Cards */}
          <div className="lg:col-span-8 bg-white p-4 sm:p-6 rounded-2xl border border-[#E8E8E5] shadow-subtle space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-[#F0F0EE]">
              <div>
                <h3 className="font-serif font-bold text-base text-[#202124]">
                  Recent Invoices
                </h3>
                <p className="text-xs text-[#70757A]">
                  Latest issued billing statements
                </p>
              </div>
              <Link
                href="/invoices"
                className="text-xs text-[#4468E8] font-medium hover:underline flex items-center gap-1 min-h-[36px] px-1"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {recentInvoices.length === 0 ? (
              <div className="py-12 text-center text-xs text-[#70757A]">
                No invoices created yet. Start with your first invoice today!
              </div>
            ) : (
              <>
                {/* Mobile Touch Cards (< sm) */}
                <div className="sm:hidden divide-y divide-[#F0F0EE]">
                  {recentInvoices.map((inv) => (
                    <Link
                      key={inv.id}
                      href={`/invoices/${inv.id}/edit`}
                      className="block py-3 space-y-1.5 active:bg-[#FAFAF8] rounded-lg"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-bold text-xs text-[#202124]">
                          {inv.invoiceNumber}
                        </span>
                        <span className="font-mono font-bold text-xs text-[#202124]">
                          {formatCurrency(inv.total, inv.currency)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2 text-[11px] text-[#70757A]">
                        <span className="truncate">
                          {inv.customer?.name || "Direct Client"} • {formatDate(inv.invoiceDate)}
                        </span>
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider shrink-0 ${
                            inv.status === "paid"
                              ? "bg-emerald-50 text-emerald-700"
                              : inv.status === "partially_paid"
                              ? "bg-amber-50 text-amber-700"
                              : inv.status === "overdue"
                              ? "bg-rose-50 text-rose-700"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {inv.status.replace("_", " ")}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>

                {/* Desktop Table (>= sm) */}
                <div className="hidden sm:block overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#E8E8E5] text-[11px] font-semibold text-[#70757A] uppercase tracking-wider">
                        <th className="py-2.5 px-2">Invoice #</th>
                        <th className="py-2.5 px-2">Customer</th>
                        <th className="py-2.5 px-2">Date</th>
                        <th className="py-2.5 px-2">Status</th>
                        <th className="py-2.5 px-2 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F0F0EE]">
                      {recentInvoices.map((inv) => (
                        <tr key={inv.id} className="hover:bg-[#FAFAF8] transition-colors">
                          <td className="py-3 px-2 font-mono font-medium text-[#202124]">
                            <Link
                              href={`/invoices/${inv.id}/edit`}
                              className="hover:text-[#4468E8]"
                            >
                              {inv.invoiceNumber}
                            </Link>
                          </td>
                          <td className="py-3 px-2 font-medium text-[#202124]">
                            {inv.customer?.name || "Direct Client"}
                          </td>
                          <td className="py-3 px-2 text-[#70757A]">
                            {formatDate(inv.invoiceDate)}
                          </td>
                          <td className="py-3 px-2">
                            <span
                              className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider ${
                                inv.status === "paid"
                                  ? "bg-emerald-50 text-emerald-700"
                                  : inv.status === "partially_paid"
                                  ? "bg-amber-50 text-amber-700"
                                  : inv.status === "overdue"
                                  ? "bg-rose-50 text-rose-700"
                                  : "bg-slate-100 text-slate-700"
                              }`}
                            >
                              {inv.status.replace("_", " ")}
                            </span>
                          </td>
                          <td className="py-3 px-2 text-right font-mono font-semibold text-[#202124]">
                            {formatCurrency(inv.total, inv.currency)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>

          {/* Quick Customers & Templates Shortcut */}
          <div className="lg:col-span-4 space-y-6">
            {/* Quick Actions Card */}
            <div className="bg-white p-5 rounded-2xl border border-[#E8E8E5] shadow-subtle space-y-3">
              <h3 className="font-serif font-bold text-sm text-[#202124]">
                Fast Actions
              </h3>
              <div className="space-y-2">
                <Link
                  href="/invoices/new"
                  className="flex items-center justify-between p-3 rounded-xl bg-[#FAFAF8] hover:bg-[#EEF2FF] hover:text-[#4468E8] border border-[#E8E8E5] transition-colors text-xs font-medium text-[#202124]"
                >
                  <span className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-[#4468E8]" />
                    Create New Invoice
                  </span>
                  <Plus className="w-3.5 h-3.5" />
                </Link>

                <Link
                  href="/customers"
                  className="flex items-center justify-between p-3 rounded-xl bg-[#FAFAF8] hover:bg-[#EEF2FF] hover:text-[#4468E8] border border-[#E8E8E5] transition-colors text-xs font-medium text-[#202124]"
                >
                  <span className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-[#4468E8]" />
                    Manage Customers ({customers.length})
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>

                <Link
                  href="/templates"
                  className="flex items-center justify-between p-3 rounded-xl bg-[#FAFAF8] hover:bg-[#EEF2FF] hover:text-[#4468E8] border border-[#E8E8E5] transition-colors text-xs font-medium text-[#202124]"
                >
                  <span className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-[#4468E8]" />
                    Browse 9 Invoice Styles
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Free PDF Tools Quick Launch */}
            <div className="bg-white p-5 rounded-2xl border border-[#E8E8E5] shadow-subtle space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-serif font-bold text-sm text-[#202124]">
                  Free PDF Tools
                </h3>
                <Link
                  href="/tools"
                  className="text-[11px] font-semibold text-[#4468E8] hover:underline"
                >
                  View All
                </Link>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <Link
                  href="/tools/merge-pdf"
                  className="p-2.5 rounded-xl bg-[#FAFAF8] hover:bg-blue-50/50 hover:border-blue-200 border border-[#E8E8E5] transition-all space-y-1 group"
                >
                  <FileStack className="w-4 h-4 text-blue-600 group-hover:scale-105 transition-transform" />
                  <p className="font-semibold text-[#202124] text-[11px] truncate">Merge PDFs</p>
                  <p className="text-[10px] text-[#70757A] truncate">Combine files</p>
                </Link>

                <Link
                  href="/tools/pdf-password-remover"
                  className="p-2.5 rounded-xl bg-[#FAFAF8] hover:bg-orange-50/50 hover:border-orange-200 border border-[#E8E8E5] transition-all space-y-1 group"
                >
                  <Unlock className="w-4 h-4 text-orange-600 group-hover:scale-105 transition-transform" />
                  <p className="font-semibold text-[#202124] text-[11px] truncate">Unlock PDF</p>
                  <p className="text-[10px] text-[#70757A] truncate">Strip password</p>
                </Link>

                <Link
                  href="/tools/pdf-editor"
                  className="p-2.5 rounded-xl bg-[#FAFAF8] hover:bg-emerald-50/50 hover:border-emerald-200 border border-[#E8E8E5] transition-all space-y-1 group"
                >
                  <FileEdit className="w-4 h-4 text-emerald-600 group-hover:scale-105 transition-transform" />
                  <p className="font-semibold text-[#202124] text-[11px] truncate">PDF Editor</p>
                  <p className="text-[10px] text-[#70757A] truncate">Annotate & sign</p>
                </Link>

                <Link
                  href="/tools/image-to-pdf"
                  className="p-2.5 rounded-xl bg-[#FAFAF8] hover:bg-purple-50/50 hover:border-purple-200 border border-[#E8E8E5] transition-all space-y-1 group"
                >
                  <ImageIcon className="w-4 h-4 text-purple-600 group-hover:scale-105 transition-transform" />
                  <p className="font-semibold text-[#202124] text-[11px] truncate">Image to PDF</p>
                  <p className="text-[10px] text-[#70757A] truncate">Convert photos</p>
                </Link>
              </div>
            </div>

            {/* Recent Customers List */}
            <div className="bg-white p-5 rounded-2xl border border-[#E8E8E5] shadow-subtle space-y-3">
              <div className="flex justify-between items-center pb-2 border-b border-[#F0F0EE]">
                <h3 className="font-serif font-bold text-sm text-[#202124]">
                  Key Clients
                </h3>
                <Link
                  href="/customers"
                  className="text-[11px] text-[#4468E8] hover:underline"
                >
                  Manage
                </Link>
              </div>

              {customers.length === 0 ? (
                <div className="text-xs text-[#70757A] py-2">
                  No customers saved yet.
                </div>
              ) : (
                <div className="space-y-2">
                  {customers.map((c) => (
                    <div
                      key={c.id}
                      className="flex items-center justify-between p-2 rounded-lg hover:bg-[#FAFAF8] text-xs"
                    >
                      <div className="overflow-hidden pr-2">
                        <div className="font-semibold text-[#202124] truncate">
                          {c.name}
                        </div>
                        <div className="text-[10px] text-[#70757A] truncate">
                          {c.companyName || c.email || "Individual"}
                        </div>
                      </div>
                      <Link
                        href={`/invoices/new?customerId=${c.id}`}
                        className="text-[11px] font-medium text-[#4468E8] hover:underline shrink-0"
                      >
                        Bill
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

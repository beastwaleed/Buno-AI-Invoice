import React from "react";
import { InvoiceData } from "@/types/invoice";
import { formatCurrency, formatDate } from "@/lib/utils";
import { isLightHexColor } from "@/lib/colorContrast";

interface TemplateProps {
  invoice: InvoiceData;
  accentColor?: string;
}

export const OceanWaveTemplate: React.FC<TemplateProps> = ({ invoice }) => {
  const {
    invoiceNumber,
    invoiceDate,
    dueDate,
    currency,
    subtotal,
    discount,
    discountType,
    taxRate,
    taxTotal,
    total,
    amountPaid,
    balanceDue,
    notes,
    paymentTerms,
    logoAreaBgColor,
    business,
    customer,
    items,
  } = invoice;

  const waveBaseColor = logoAreaBgColor || "#084C9E";
  const lightWaveBg = isLightHexColor(waveBaseColor);
  const headerPrimary = lightWaveBg ? "text-[#0F172A]" : "text-white";
  const headerMuted = lightWaveBg ? "text-[#334155]" : "text-blue-100";
  const logoFrame = lightWaveBg ? "bg-black/5 border border-black/10" : "bg-white/15";

  return (
    <div className="w-full bg-white text-[#1E293B] font-sans min-h-[920px] flex flex-col justify-between relative overflow-hidden">
      <div>
        {/* Curved Dual-Layer Wave Header Banner */}
        <div data-invoice-cat="header" className="relative w-full overflow-hidden">
          <svg
            viewBox="0 0 1200 220"
            preserveAspectRatio="none"
            className="w-full h-44 block"
          >
            <defs>
              <linearGradient id="ocean-wave-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={waveBaseColor} />
                <stop offset="55%" stopColor={logoAreaBgColor ? waveBaseColor : "#0D63C8"} />
                <stop offset="100%" stopColor={logoAreaBgColor ? waveBaseColor : "#053878"} />
              </linearGradient>
            </defs>
            <path
              d="M0,0 L1200,0 L1200,155 C960,210 660,130 340,185 C170,215 65,190 0,165 Z"
              fill="url(#ocean-wave-grad)"
            />
            {!logoAreaBgColor && (
              <path
                d="M0,0 L1200,0 L1200,65 C940,130 620,25 250,95 C120,120 40,105 0,90 Z"
                fill="#FFFFFF"
                opacity="0.1"
              />
            )}
          </svg>

          {/* Header Foreground Content */}
          <div className={`absolute inset-x-0 top-0 px-8 md:px-10 pt-7 flex justify-between items-start gap-4 ${headerPrimary}`}>
            <div className="flex items-center gap-3.5 min-w-0">
              {business.logoUrl && (
                <div data-invoice-cat="logo" className="shrink-0">
                  <div className={`${logoFrame} p-1.5 rounded-xl inline-flex items-center justify-center max-h-16 max-w-[160px]`}>
                    <img
                      src={business.logoUrl}
                      alt={business.businessName}
                      data-invoice-logo="true"
                      className="max-h-10 max-w-full object-contain"
                    />
                  </div>
                </div>
              )}
              <div className="min-w-0">
                <h1 data-invoice-text="title" className="text-4xl md:text-5xl font-black tracking-wide uppercase leading-none">
                  INVOICE
                </h1>
                <p data-invoice-text="business-name" className={`text-xs font-semibold mt-1 truncate ${headerMuted}`}>
                  {business.businessName}
                </p>
              </div>
            </div>

            <div className="text-right shrink-0 pt-2">
              <span data-invoice-text="inv-number" className={`text-sm font-mono font-bold tracking-wider ${headerPrimary}`}>
                NO: {invoiceNumber}
              </span>
            </div>
          </div>
        </div>

        {/* Body Container */}
        <div className="px-8 md:px-12 pb-8 space-y-6">
          {/* Bill To / From Two-Column Block */}
          <div data-invoice-cat="body" className="grid grid-cols-2 gap-8 text-xs text-slate-600 pt-2">
            <div>
              <span data-invoice-text="client-title" className="font-bold text-[#0F172A] text-sm block mb-1.5">
                Bill To:
              </span>
              <p data-invoice-text="client-name" className="font-semibold text-slate-900">
                {customer?.name || "Client Name"}
              </p>
              <div data-invoice-text="client-details" className="space-y-0.5 mt-0.5">
                {customer?.companyName && <p>{customer.companyName}</p>}
                {customer?.phone && <p>{customer.phone}</p>}
                {customer?.address && <p className="whitespace-pre-line">{customer.address}</p>}
                {customer?.email && <p>{customer.email}</p>}
              </div>
            </div>

            <div className="text-right">
              <span data-invoice-text="issuer-title" className="font-bold text-[#0F172A] text-sm block mb-1.5">
                From:
              </span>
              <p className="font-semibold text-slate-900">
                {business.ownerName || business.businessName}
              </p>
              <div data-invoice-text="business-details" className="space-y-0.5 mt-0.5">
                {business.phone && <p>{business.phone}</p>}
                {business.address && <p className="whitespace-pre-line">{business.address}</p>}
                {business.email && <p>{business.email}</p>}
              </div>
            </div>
          </div>

          {/* Date Strip */}
          <div data-invoice-cat="body" className="flex flex-wrap justify-between items-center text-xs text-slate-700 pt-1">
            <span data-invoice-text="inv-date" className="font-medium">
              Date: <strong className="text-slate-900">{formatDate(invoiceDate)}</strong>
            </span>
            {dueDate && (
              <span data-invoice-text="inv-due" className="font-medium">
                Due Date: <strong className="text-slate-900">{formatDate(dueDate)}</strong>
              </span>
            )}
          </div>

          {/* Navy Blue Header Bordered Grid Table */}
          <div data-invoice-cat="table" className="border border-slate-400">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr data-invoice-text="table-head" className="bg-[#0B4EA2] text-white font-semibold text-xs">
                  <th className="py-2.5 px-3 border-r border-[#1E63BA]">Description</th>
                  <th className="py-2.5 px-3 border-r border-[#1E63BA] text-center w-16">Qty</th>
                  <th className="py-2.5 px-3 border-r border-[#1E63BA] text-right w-24">Price</th>
                  <th className="py-2.5 px-3 text-right w-28">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-300">
                {items.map((item, idx) => (
                  <tr key={idx}>
                    <td data-invoice-text="table-desc" className="py-2.5 px-3 border-r border-slate-300 text-slate-800 font-medium">
                      {item.description}
                    </td>
                    <td data-invoice-text="table-qty" className="py-2.5 px-3 border-r border-slate-300 text-center font-mono text-slate-700">
                      {item.quantity}
                    </td>
                    <td data-invoice-text="table-price" className="py-2.5 px-3 border-r border-slate-300 text-right font-mono text-slate-700">
                      {formatCurrency(item.unitPrice, currency)}
                    </td>
                    <td data-invoice-text="table-amount" className="py-2.5 px-3 text-right font-mono font-semibold text-slate-900">
                      {formatCurrency(item.lineTotal, currency)}
                    </td>
                  </tr>
                ))}
                {Array.from({ length: Math.max(0, 5 - items.length) }).map((_, i) => (
                  <tr key={`pad-${i}`} className="h-8 border-t border-slate-300">
                    <td className="border-r border-slate-300"></td>
                    <td className="border-r border-slate-300"></td>
                    <td className="border-r border-slate-300"></td>
                    <td></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Right-Aligned Summary Bar (Subtotal, Discount, Tax, Total, Advance Paid, Balance Due) */}
          <div data-invoice-cat="total" className="flex justify-end">
            <div className="w-full sm:w-80 space-y-1.5 text-xs">
              {(discount > 0 || taxRate > 0 || amountPaid > 0) && (
                <div data-invoice-text="subtotal" className="flex justify-between px-3 py-1 text-slate-600">
                  <span>Sub Total</span>
                  <span className="font-mono font-medium">{formatCurrency(subtotal, currency)}</span>
                </div>
              )}

              {discount > 0 && (
                <div data-invoice-text="discount" className="flex justify-between px-3 py-1 text-emerald-700 font-medium">
                  <span>Discount</span>
                  <span className="font-mono">
                    -{formatCurrency(
                      discountType === "percentage" ? (subtotal * discount) / 100 : discount,
                      currency
                    )}
                  </span>
                </div>
              )}

              {taxRate > 0 && (
                <div data-invoice-text="tax" className="flex justify-between px-3 py-1 text-slate-600">
                  <span>Tax ({taxRate}%)</span>
                  <span className="font-mono">+{formatCurrency(taxTotal, currency)}</span>
                </div>
              )}

              <div
                data-invoice-text="grand-total"
                className="bg-[#0B4EA2] text-white px-4 py-2.5 font-bold flex justify-between items-center text-sm"
              >
                <span>{discount > 0 || taxRate > 0 || amountPaid > 0 ? "Total" : "Sub Total"}</span>
                <span className="font-mono">{formatCurrency(total, currency)}</span>
              </div>

              {amountPaid > 0 && (
                <>
                  <div className="flex justify-between px-3 py-1 text-emerald-700 font-semibold">
                    <span>Advance Paid</span>
                    <span className="font-mono">-{formatCurrency(amountPaid, currency)}</span>
                  </div>
                  <div className="bg-[#0F172A] text-white px-4 py-2 font-bold flex justify-between items-center text-sm">
                    <span>Balance Due</span>
                    <span className="font-mono">{formatCurrency(balanceDue, currency)}</span>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Note Ruled Lines */}
          <div data-invoice-cat="total" className="w-full sm:w-80 pt-2 space-y-2 text-xs">
            <div className="border-b border-slate-400 pb-1">
              <span className="font-bold text-slate-900">Note: </span>
              <span data-invoice-text="notes" className="text-slate-600">
                {notes || paymentTerms || ""}
              </span>
            </div>
            <div className="border-b border-slate-300 h-4" />
          </div>
        </div>
      </div>

      {/* Bottom Payment Information & Thank You! */}
      <div className="px-8 md:px-12 pb-10 pt-4 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6">
        <div className="text-xs text-slate-700 space-y-1.5">
          <span className="font-bold text-slate-900 text-sm block">Payment Information:</span>
          {business.bankDetails ? (
            <p data-invoice-text="bank-details" className="font-mono text-[11px] whitespace-pre-line text-slate-600">
              {business.bankDetails}
            </p>
          ) : (
            <div className="space-y-0.5 text-slate-600">
              <p><strong className="text-slate-800">Bank:</strong> {business.businessName}</p>
              <p><strong className="text-slate-800">Email:</strong> {business.email || "billing@company.com"}</p>
            </div>
          )}
        </div>

        <div className="text-right">
          <span className="text-3xl font-light tracking-tight text-slate-900">
            Thank You!
          </span>
        </div>
      </div>
    </div>
  );
};

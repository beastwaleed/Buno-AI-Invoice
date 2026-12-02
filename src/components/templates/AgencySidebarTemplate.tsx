import React from "react";
import { InvoiceData } from "@/types/invoice";
import { formatCurrency, formatDate } from "@/lib/utils";
import { isLightHexColor } from "@/lib/colorContrast";

interface TemplateProps {
  invoice: InvoiceData;
  accentColor?: string;
}

export const AgencySidebarTemplate: React.FC<TemplateProps> = ({ invoice }) => {
  const {
    invoiceNumber,
    invoiceDate,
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

  const sidebarBg = logoAreaBgColor || "#1E2125";
  const lightSidebar = isLightHexColor(sidebarBg);

  const primaryText = lightSidebar ? "text-[#1C1E21]" : "text-white";
  const secondaryText = lightSidebar ? "text-[#4B5563]" : "text-[#D1D5DB]";
  const mutedText = lightSidebar ? "text-[#6B7280]" : "text-[#9CA3AF]";
  const borderDivider = lightSidebar ? "border-black/10" : "border-white/10";
  const dotBg = lightSidebar ? "bg-slate-700" : "bg-white";
  const logoFrameBg = lightSidebar
    ? "bg-black/5 border-black/10"
    : "bg-white/10 border-white/15";

  const displayedTopDue = amountPaid > 0 ? balanceDue : total;

  return (
    <div className="w-full min-w-[760px] bg-[#F4F5F7] text-[#1C1E21] font-sans min-h-[980px] flex relative overflow-hidden shadow-sm selection:bg-orange-100">
      {/* Top Right Orange Quarter-Circle Graphic */}
      <div className="absolute top-0 right-0 w-24 h-24 pointer-events-none overflow-hidden z-10">
        <div className="w-24 h-24 bg-[#DE6838] rounded-bl-full" />
      </div>

      {/* LEFT COLUMN: Full Height Brand Sidebar (customizable background) */}
      <div
        style={{ backgroundColor: sidebarBg }}
        className={`w-[248px] shrink-0 flex flex-col justify-between z-10 p-6 shadow-sm ${primaryText}`}
      >
        <div className="space-y-6">
          {/* Agency Brand Logo & Name — Stacked cleanly so long names & resized logos NEVER collide */}
          <div data-invoice-cat="header" className="flex flex-col items-start gap-2.5 w-full">
            {business.logoUrl ? (
              <div data-invoice-cat="logo" className="w-full flex justify-start">
                <div
                  className={`${logoFrameBg} rounded-xl p-2 inline-flex items-center justify-center max-w-full overflow-hidden border`}
                >
                  <img
                    src={business.logoUrl}
                    alt={business.businessName}
                    data-invoice-logo="true"
                    className="max-h-12 max-w-full object-contain"
                  />
                </div>
              </div>
            ) : (
              <div className="w-9 h-9 rounded-lg bg-[#DE6838] flex items-center justify-center text-white font-black text-sm shadow-sm shrink-0">
                &diams;
              </div>
            )}

            <div className="w-full min-w-0">
              <span
                data-invoice-text="business-name"
                className={`font-extrabold text-sm tracking-wide uppercase block break-words leading-snug ${primaryText}`}
              >
                {business.businessName || "CREATIVE STUDIO"}
              </span>
              <span
                className={`text-[9px] uppercase tracking-widest block mt-0.5 ${mutedText}`}
              >
                STUDIO BILLING
              </span>
            </div>
          </div>

          {/* Invoice To Block */}
          <div data-invoice-cat="body" className="space-y-1 text-xs">
            <span
              data-invoice-text="client-title"
              className={`text-[9px] font-semibold uppercase tracking-wider block ${mutedText}`}
            >
              Invoice To:
            </span>
            <p data-invoice-text="client-name" className={`font-bold text-xs leading-snug ${primaryText}`}>
              {customer?.name || "Elena Rostova"}
            </p>
            <div data-invoice-text="client-details">
              {customer?.companyName && (
                <p className={`text-[11px] font-medium ${secondaryText}`}>{customer.companyName}</p>
              )}
              {customer?.phone && (
                <p className={`text-[10px] ${mutedText}`}>P : {customer.phone}</p>
              )}
              {customer?.email && (
                <p className={`text-[10px] break-all ${mutedText}`}>
                  M : {customer.email}
                </p>
              )}
              {customer?.address && (
                <p className={`text-[10px] whitespace-pre-line leading-relaxed pt-0.5 ${mutedText}`}>
                  {customer.address}
                </p>
              )}
            </div>
          </div>

          {/* Orange Horizontal Divider Rule */}
          <div className="w-8 h-0.5 bg-[#DE6838] rounded-full" />

          {/* Payment Method / Bank Details */}
          <div className="space-y-1 text-xs">
            <span className={`text-[9px] font-semibold uppercase tracking-wider block ${mutedText}`}>
              Payment Method:
            </span>
            {business.bankDetails ? (
              <p
                data-invoice-text="bank-details"
                className={`font-mono text-[10px] whitespace-pre-line leading-relaxed ${secondaryText}`}
              >
                {business.bankDetails}
              </p>
            ) : (
              <div className={`text-[10px] space-y-0.5 ${secondaryText}`}>
                <p>&bull; Direct Bank Wire</p>
                <p>&bull; Quote Ref: {invoiceNumber}</p>
              </div>
            )}
          </div>

          {/* Additional Studio Metadata */}
          {business.taxNumber && (
            <div className={`text-[10px] space-y-0.5 pt-1 ${mutedText}`}>
              <span className={`text-[9px] font-semibold uppercase tracking-wider block ${secondaryText}`}>
                Tax Registration:
              </span>
              <p className="font-mono">{business.taxNumber}</p>
            </div>
          )}

          {/* Decorative Dot Matrix (2 rows of 4 dots) */}
          <div className="grid grid-cols-4 gap-1.5 w-12 opacity-30 pt-1">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className={`w-1 h-1 rounded-full ${dotBg}`} />
            ))}
          </div>
        </div>

        {/* Lower Sidebar Area: Terms & Conditions and Reference */}
        <div className={`space-y-3 pt-6 border-t ${borderDivider} shrink-0`}>
          {/* Decorative Horizontal Lines + Orange Cross */}
          <div className="flex items-center gap-2 opacity-60">
            <span className="text-[#DE6838] font-black text-lg select-none leading-none">&times;</span>
            <div className="space-y-1">
              <div className={`w-6 h-0.5 opacity-40 ${dotBg}`} />
              <div className={`w-4 h-0.5 opacity-40 ${dotBg}`} />
            </div>
          </div>

          {/* Term & Condition */}
          <div className="space-y-1 text-xs">
            <span className={`font-bold uppercase tracking-wider text-[10px] block ${primaryText}`}>
              Term & Condition:
            </span>
            <p data-invoice-text="payment-terms" className={`text-[10px] leading-relaxed ${mutedText}`}>
              {paymentTerms || notes || "All invoices must be settled in full prior to release of final production assets."}
            </p>
            {/* 6 Decorative Dots Matrix (3x2) */}
            <div className="grid grid-cols-3 gap-1 w-6 opacity-30 pt-1">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className={`w-1 h-1 rounded-full ${dotBg}`} />
              ))}
            </div>
          </div>

          {/* Reference Number */}
          <div data-invoice-text="inv-number" className={`text-[9px] font-mono tracking-wider pt-1 ${mutedText}`}>
            REF: {invoiceNumber}
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: Main Invoice Content */}
      <div className="flex-1 min-w-0 p-6 md:p-8 flex flex-col justify-between relative bg-[#F4F5F7]">
        <div>
          {/* Top Header: INVOICE title & Total Due */}
          <div data-invoice-cat="header" className="flex justify-between items-start pb-5">
            <div className="space-y-2">
              <h1 data-invoice-text="title" className="text-4xl md:text-5xl font-black text-[#1C1E21] tracking-tight uppercase leading-none">
                INVOICE
              </h1>

              {/* Total Due Stack directly below INVOICE */}
              <div className="pt-1">
                <span className="text-[11px] font-semibold text-[#70757A] uppercase tracking-wider block">
                  {amountPaid > 0 ? "Balance Due :" : "Total Due :"}
                </span>
                <div className="flex items-center gap-3 mt-0.5">
                  <span className="text-2xl font-mono font-black text-[#1C1E21] tracking-tight">
                    {currency} : {formatCurrency(displayedTopDue, currency)}
                  </span>
                  <div className="grid grid-cols-3 gap-1 opacity-30">
                    {Array.from({ length: 6 }).map((_, i) => (
                      <div key={i} className="w-1.5 h-1.5 rounded-full bg-[#1C1E21]" />
                    ))}
                  </div>
                </div>
              </div>

              <p data-invoice-text="inv-date" className="text-[11px] text-[#70757A] font-mono pt-0.5">
                Invoice Date: {formatDate(invoiceDate)}
              </p>
            </div>

            {/* Top Right Decorative Orange Cross */}
            <div className="pr-10 pt-2">
              <span className="text-[#DE6838] font-bold text-2xl select-none">&times;</span>
            </div>
          </div>

          {/* Rounded Terracotta Table Header */}
          <div data-invoice-cat="table" className="my-4 overflow-hidden rounded-xl bg-white shadow-2xs border border-[#E8E8E5]">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr data-invoice-text="table-head" className="bg-[#DE6838] text-white font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-2.5 px-3 w-12 text-center">Qty</th>
                  <th className="py-2.5 px-4">Product & Services</th>
                  <th className="py-2.5 px-4 text-right w-28">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F0EE]">
                {items.map((item, index) => (
                  <tr key={index} className="hover:bg-[#FAFAF8] transition-colors">
                    <td data-invoice-text="table-qty" className="py-3 px-3 text-center font-mono font-medium text-[#70757A] text-[11px]">
                      {String(index + 1).padStart(2, "0")}
                    </td>
                    <td data-invoice-text="table-desc" className="py-3 px-4">
                      <p className="font-bold text-[#1C1E21] text-xs">{item.description}</p>
                      <p className="text-[10px] text-[#9CA3AF] mt-0.5">
                        {item.quantity} {item.unit || "unit"} &times; {formatCurrency(item.unitPrice, currency)}
                      </p>
                    </td>
                    <td data-invoice-text="table-amount" className="py-3 px-4 text-right font-mono font-bold text-[#1C1E21] text-xs">
                      {formatCurrency(item.lineTotal, currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals Section (including Advance Paid & Balance Due) */}
          <div data-invoice-cat="total" className="flex justify-end pt-3">
            <div className="w-64 space-y-1.5 text-xs">
              <div data-invoice-text="subtotal" className="flex justify-between text-[#70757A] px-2">
                <span>Subtotal:</span>
                <span className="font-mono font-medium">{formatCurrency(subtotal, currency)}</span>
              </div>

              {discount > 0 && (
                <div data-invoice-text="discount" className="flex justify-between text-emerald-600 px-2 font-medium">
                  <span>Discount:</span>
                  <span className="font-mono">
                    -{formatCurrency(
                      discountType === "percentage" ? (subtotal * discount) / 100 : discount,
                      currency
                    )}
                  </span>
                </div>
              )}

              {taxRate > 0 && (
                <div data-invoice-text="tax" className="flex justify-between text-[#70757A] px-2">
                  <span>Tax [{taxRate}%]:</span>
                  <span className="font-mono font-medium">+{formatCurrency(taxTotal, currency)}</span>
                </div>
              )}

              {/* Solid Terracotta Grand Total Pill Badge */}
              <div
                data-invoice-text="grand-total"
                className="bg-[#DE6838] text-white py-2.5 px-4 rounded-xl font-bold flex justify-between items-center text-xs shadow-sm mt-2"
              >
                <span className="uppercase tracking-wider">Grand Total:</span>
                <span className="font-mono text-sm tracking-tight">
                  {formatCurrency(total, currency)}
                </span>
              </div>

              {amountPaid > 0 && (
                <>
                  <div className="flex justify-between text-emerald-700 font-semibold px-2 pt-1">
                    <span>Advance Paid:</span>
                    <span className="font-mono">-{formatCurrency(amountPaid, currency)}</span>
                  </div>
                  <div className="bg-[#1C1E21] text-white py-2 px-4 rounded-xl font-bold flex justify-between items-center text-xs shadow-sm">
                    <span className="uppercase tracking-wider">Balance Due:</span>
                    <span className="font-mono text-sm tracking-tight">
                      {formatCurrency(balanceDue, currency)}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Signature Line */}
        <div className="pt-6 border-t border-[#E8E8E5] flex justify-end items-end mt-8">
          <div className="text-center w-52">
            <span className="font-serif italic text-2xl text-[#1C1E21] block tracking-tight">
              {business.ownerName || "Alexander Wright"}
            </span>
            <div className="border-t border-[#1C1E21] mt-1 pt-1">
              <span className="text-[9px] text-[#70757A] uppercase tracking-widest block font-medium">
                Authorized Signatory
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

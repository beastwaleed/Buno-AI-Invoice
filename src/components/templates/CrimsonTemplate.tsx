import React from "react";
import { InvoiceData } from "@/types/invoice";
import { formatCurrency, formatDate } from "@/lib/utils";
import { isLightHexColor } from "@/lib/colorContrast";

interface TemplateProps {
  invoice: InvoiceData;
  accentColor?: string;
}

export const CrimsonTemplate: React.FC<TemplateProps> = ({ invoice }) => {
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

  const headerBg = logoAreaBgColor || "#D91B24";
  const lightHeader = isLightHexColor(headerBg);
  const headerPrimary = lightHeader ? "text-[#111827]" : "text-white";
  const headerSub = lightHeader ? "text-[#4B5563]" : "text-white/80";
  const logoFrameBg = lightHeader ? "bg-black/5 border border-black/10" : "bg-white/15";

  return (
    <div className="w-full bg-[#0E1E38] text-white font-sans min-h-[900px] flex flex-col justify-between relative overflow-hidden">
      <div>
        {/* Top Bold Header (customizable background) */}
        <div
          data-invoice-cat="header"
          style={{ backgroundColor: headerBg }}
          className={`p-8 md:p-10 flex justify-between items-center gap-4 ${headerPrimary}`}
        >
          <div className="flex items-center gap-3 min-w-0">
            {business.logoUrl ? (
              <div data-invoice-cat="logo" className="inline-block shrink-0">
                <div
                  className={`${logoFrameBg} p-1.5 rounded-lg flex items-center justify-center max-h-16 max-w-[160px]`}
                >
                  <img
                    src={business.logoUrl}
                    alt={business.businessName}
                    data-invoice-logo="true"
                    className="max-h-9 max-w-full object-contain"
                  />
                </div>
              </div>
            ) : (
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg shrink-0 ${
                  lightHeader ? "bg-black/10 text-[#111827]" : "bg-white/20 text-white"
                }`}
              >
                &infin;
              </div>
            )}
            <div className="min-w-0">
              <span data-invoice-text="business-name" className="font-bold text-lg leading-tight block break-words">
                {business.businessName}
              </span>
              <span className={`text-[11px] ${headerSub}`}>Official Service Invoice</span>
            </div>
          </div>

          <h1 data-invoice-text="title" className="text-4xl md:text-5xl font-black tracking-wider uppercase shrink-0">
            INVOICE
          </h1>
        </div>

        {/* Client & Date Details */}
        <div data-invoice-cat="body" className="p-8 md:p-10 pb-4 grid grid-cols-2 gap-8 text-xs text-slate-300">
          <div>
            <span data-invoice-text="client-title" className="font-semibold text-white block mb-1">
              Invoice To
            </span>
            <p data-invoice-text="client-name" className="font-bold text-white text-sm">
              {customer?.name || "Client"}
            </p>
            <div data-invoice-text="client-details">
              {customer?.phone && <p>{customer.phone}</p>}
              {customer?.email && <p>{customer.email}</p>}
              {customer?.address && <p className="whitespace-pre-line mt-0.5">{customer.address}</p>}
            </div>
          </div>

          <div data-invoice-text="invoice-meta" className="text-right space-y-1">
            <div>
              <span className="text-slate-400">Date : </span>
              <span data-invoice-text="inv-date" className="font-mono text-white">
                {formatDate(invoiceDate)}
              </span>
            </div>
            <div>
              <span className="text-slate-400">Invoice No : </span>
              <span data-invoice-text="inv-number" className="font-mono text-white">
                {invoiceNumber}
              </span>
            </div>
          </div>
        </div>

        {/* Sage Green Header Table */}
        <div data-invoice-cat="table" className="px-8 md:px-10 my-4">
          <table className="w-full text-left text-xs">
            <thead>
              <tr data-invoice-text="table-head" className="bg-[#4E796B] text-white font-bold uppercase tracking-wider text-[11px]">
                <th className="py-2.5 px-3 w-12 text-center">NO</th>
                <th className="py-2.5 px-3">DESCRIPTION</th>
                <th className="py-2.5 px-3 text-center w-16">QTY</th>
                <th className="py-2.5 px-3 text-right w-24">PRICE</th>
                <th className="py-2.5 px-3 text-right w-28">TOTAL</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F3354]">
              {items.map((item, index) => (
                <tr key={index} className={index % 2 === 1 ? "bg-[#142948]" : ""}>
                  <td className="py-3 px-3 text-center font-mono text-slate-400">
                    {index + 1}
                  </td>
                  <td data-invoice-text="table-desc" className="py-3 px-3 font-medium text-white">
                    {item.description}
                  </td>
                  <td data-invoice-text="table-qty" className="py-3 px-3 text-center font-mono text-slate-300">
                    {item.quantity}
                  </td>
                  <td data-invoice-text="table-price" className="py-3 px-3 text-right font-mono text-slate-300">
                    {formatCurrency(item.unitPrice, currency)}
                  </td>
                  <td data-invoice-text="table-amount" className="py-3 px-3 text-right font-mono font-bold text-white">
                    {formatCurrency(item.lineTotal, currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Financial Totals & Advance Payment */}
          <div data-invoice-cat="total" className="mt-4 pt-3 border-t border-[#1F3354] flex justify-end">
            <div className="w-full sm:w-72 space-y-1.5 text-xs px-3">
              {(discount > 0 || taxRate > 0 || amountPaid > 0) && (
                <div data-invoice-text="subtotal" className="flex justify-between text-slate-300">
                  <span>Subtotal</span>
                  <span className="font-mono">{formatCurrency(subtotal, currency)}</span>
                </div>
              )}

              {discount > 0 && (
                <div data-invoice-text="discount" className="flex justify-between text-emerald-400">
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
                <div data-invoice-text="tax" className="flex justify-between text-slate-300">
                  <span>Tax ({taxRate}%)</span>
                  <span className="font-mono">+{formatCurrency(taxTotal, currency)}</span>
                </div>
              )}

              <div data-invoice-text="grand-total" className="flex justify-between items-center py-2 text-sm font-bold text-white border-t border-[#1F3354]">
                <span className="uppercase tracking-widest text-xs text-slate-300">TOTAL</span>
                <span className="font-mono text-lg text-emerald-400">
                  {formatCurrency(total, currency)}
                </span>
              </div>

              {amountPaid > 0 && (
                <>
                  <div className="flex justify-between text-emerald-300 font-medium">
                    <span>Advance Paid</span>
                    <span className="font-mono">-{formatCurrency(amountPaid, currency)}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 px-3 rounded-lg bg-white/10 border border-white/15 font-bold text-sm text-white">
                    <span className="uppercase tracking-wider text-xs">Balance Due</span>
                    <span className="font-mono text-base text-amber-300">
                      {formatCurrency(balanceDue, currency)}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Terms & Payment Information with Script Signature */}
        <div data-invoice-cat="total" className="px-8 md:px-10 py-6 grid grid-cols-2 gap-8 text-xs text-slate-300">
          <div className="space-y-3">
            <div>
              <span className="font-bold text-white block mb-0.5">
                Terms and Conditions
              </span>
              <p data-invoice-text="payment-terms" className="text-[11px] text-slate-400 leading-relaxed">
                {paymentTerms || notes || "Invoices must be paid within the specified timeframe stated on the invoice."}
              </p>
            </div>

            <div>
              <span className="font-bold text-white block mb-0.5">
                Payment Information
              </span>
              <p data-invoice-text="bank-details" className="font-mono text-[11px] text-slate-400 whitespace-pre-line">
                {business.bankDetails || "Bank: Direct Wire Transfer\nRef: Quote invoice number"}
              </p>
            </div>
          </div>

          <div className="text-center flex flex-col justify-end items-end pr-4">
            <div className="text-center w-48">
              <span className="font-serif italic text-2xl text-white block mb-1">
                {business.ownerName || "Authorized Sign"}
              </span>
              <div className="border-t border-slate-600 pt-1">
                <span className="text-xs font-semibold text-white block">
                  {business.ownerName || business.businessName}
                </span>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider">
                  Administrator
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Dual Accent Stripes at Bottom */}
      <div className="w-full">
        <div className="h-2 bg-[#EAB308]"></div>
        <div className="h-3 bg-[#22C55E]"></div>
      </div>
    </div>
  );
};

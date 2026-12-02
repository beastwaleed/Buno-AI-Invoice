import React from "react";
import { InvoiceData } from "@/types/invoice";
import { formatCurrency, formatDate } from "@/lib/utils";
import { isLightHexColor } from "@/lib/colorContrast";

interface TemplateProps {
  invoice: InvoiceData;
  accentColor?: string;
}

export const WaveTemplate: React.FC<TemplateProps> = ({ invoice }) => {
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

  const hasCustomLogoBg = Boolean(logoAreaBgColor);
  const lightLogoBg = hasCustomLogoBg ? isLightHexColor(logoAreaBgColor) : true;

  return (
    <div className="w-full bg-white text-[#202124] font-sans min-h-[900px] flex flex-col justify-between relative overflow-hidden">
      <div className="p-8 md:p-12 flex-1">
        {/* Header Bar */}
        <div
          data-invoice-cat="header"
          style={logoAreaBgColor ? { backgroundColor: logoAreaBgColor } : undefined}
          className={`flex justify-between items-start pb-6 ${
            logoAreaBgColor
              ? `p-5 rounded-2xl mb-4 ${lightLogoBg ? "text-[#202124]" : "text-white"}`
              : ""
          }`}
        >
          <div>
            {business.logoUrl ? (
              <div data-invoice-cat="logo" className="inline-block mb-2">
                <img
                  src={business.logoUrl}
                  alt={business.businessName}
                  data-invoice-logo="true"
                  className="h-10 w-auto object-contain"
                />
              </div>
            ) : (
              <div
                className={`text-xs font-bold tracking-widest uppercase mb-1 ${
                  lightLogoBg ? "text-neutral-400" : "text-white/60"
                }`}
              >
                YOUR LOGO
              </div>
            )}
            <div
              data-invoice-text="business-name"
              className={`text-sm font-semibold ${
                lightLogoBg ? "text-[#202124]" : "text-white"
              }`}
            >
              {business.businessName}
            </div>
          </div>

          <div className="text-right">
            <span
              data-invoice-text="inv-number"
              className={`text-xs font-mono uppercase tracking-widest ${
                lightLogoBg ? "text-neutral-500" : "text-white/80"
              }`}
            >
              NO. {invoiceNumber}
            </span>
          </div>
        </div>

        {/* Big Bold INVOICE Title */}
        <div data-invoice-cat="header" className="pt-4 pb-6">
          <h1 data-invoice-text="title" className="text-5xl font-black tracking-tight text-neutral-900">
            INVOICE
          </h1>
          <div className="flex flex-wrap gap-4 text-xs font-medium text-neutral-600 mt-2">
            <span data-invoice-text="inv-date">Date: {formatDate(invoiceDate)}</span>
            {dueDate && <span data-invoice-text="inv-due">Due: {formatDate(dueDate)}</span>}
          </div>
        </div>

        {/* Billed To / From Split */}
        <div data-invoice-cat="body" className="grid grid-cols-2 gap-8 py-6 text-xs text-neutral-600">
          <div>
            <span data-invoice-text="client-title" className="font-bold text-neutral-900 block mb-1">
              Billed to:
            </span>
            <p data-invoice-text="client-name" className="font-semibold text-neutral-800">
              {customer?.name || "Client"}
            </p>
            <div data-invoice-text="client-details">
              {customer?.companyName && <p>{customer.companyName}</p>}
              {customer?.address && (
                <p className="whitespace-pre-line text-neutral-500 mt-0.5">
                  {customer.address}
                </p>
              )}
              {customer?.email && <p className="text-neutral-500">{customer.email}</p>}
            </div>
          </div>

          <div>
            <span data-invoice-text="issuer-title" className="font-bold text-neutral-900 block mb-1">
              From:
            </span>
            <p className="font-semibold text-neutral-800">
              {business.ownerName || business.businessName}
            </p>
            <div data-invoice-text="business-details">
              {business.address && (
                <p className="whitespace-pre-line text-neutral-500 mt-0.5">
                  {business.address}
                </p>
              )}
              {business.email && <p className="text-neutral-500">{business.email}</p>}
              {business.phone && <p className="text-neutral-500">{business.phone}</p>}
            </div>
          </div>
        </div>

        {/* Table with subtle gray header */}
        <div data-invoice-cat="table" className="my-4">
          <table className="w-full text-left text-xs">
            <thead>
              <tr data-invoice-text="table-head" className="bg-neutral-100 text-neutral-700 font-semibold text-[11px]">
                <th className="py-2.5 px-3">Item</th>
                <th className="py-2.5 px-3 text-center w-20">Quantity</th>
                <th className="py-2.5 px-3 text-right w-24">Price</th>
                <th className="py-2.5 px-3 text-right w-28">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {items.map((item, idx) => (
                <tr key={idx}>
                  <td data-invoice-text="table-desc" className="py-3 px-3 font-medium text-neutral-800">
                    {item.description}
                  </td>
                  <td data-invoice-text="table-qty" className="py-3 px-3 text-center font-mono text-neutral-600">
                    {item.quantity}
                  </td>
                  <td data-invoice-text="table-price" className="py-3 px-3 text-right font-mono text-neutral-600">
                    {formatCurrency(item.unitPrice, currency)}
                  </td>
                  <td data-invoice-text="table-amount" className="py-3 px-3 text-right font-mono font-medium text-neutral-900">
                    {formatCurrency(item.lineTotal, currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Financial Breakdown & Advance Payment */}
          <div data-invoice-cat="total" className="mt-4 pt-3 border-t border-neutral-200 flex justify-end">
            <div className="w-full sm:w-72 space-y-1.5 text-xs px-3">
              {(discount > 0 || taxRate > 0 || amountPaid > 0) && (
                <div data-invoice-text="subtotal" className="flex justify-between text-neutral-600">
                  <span>Subtotal</span>
                  <span className="font-mono">{formatCurrency(subtotal, currency)}</span>
                </div>
              )}

              {discount > 0 && (
                <div data-invoice-text="discount" className="flex justify-between text-emerald-700">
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
                <div data-invoice-text="tax" className="flex justify-between text-neutral-600">
                  <span>Tax ({taxRate}%)</span>
                  <span className="font-mono">+{formatCurrency(taxTotal, currency)}</span>
                </div>
              )}

              <div
                data-invoice-text="grand-total"
                className="flex justify-between items-center py-2.5 border-t border-b border-neutral-300 font-bold text-sm text-neutral-900"
              >
                <span>Total</span>
                <span className="font-mono text-base">{formatCurrency(total, currency)}</span>
              </div>

              {amountPaid > 0 && (
                <>
                  <div className="flex justify-between text-emerald-700 font-medium pt-0.5">
                    <span>Advance Paid</span>
                    <span className="font-mono">-{formatCurrency(amountPaid, currency)}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 px-2.5 rounded-lg bg-slate-900 text-white font-bold text-sm">
                    <span>Balance Due</span>
                    <span className="font-mono">{formatCurrency(balanceDue, currency)}</span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Payment & Notes */}
        <div data-invoice-cat="total" className="text-xs text-neutral-600 space-y-1.5 pt-4">
          {paymentTerms && (
            <p data-invoice-text="payment-terms">
              <span className="font-bold text-neutral-900">Payment terms:</span>{" "}
              {paymentTerms}
            </p>
          )}
          {business.bankDetails && (
            <p data-invoice-text="bank-details" className="font-mono text-[11px] whitespace-pre-line text-neutral-600">
              {business.bankDetails}
            </p>
          )}
          {notes && (
            <p data-invoice-text="notes">
              <span className="font-bold text-neutral-900">Note:</span> {notes}
            </p>
          )}
        </div>
      </div>

      {/* Full-Width Decorative Wave Graphic Footer (100% width edge-to-edge) */}
      <div className="w-full mt-8 pointer-events-none shrink-0">
        <svg
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
          className="w-full h-24 block"
        >
          <path
            d="M0,40 C360,110 840,-20 1200,50 L1200,120 L0,120 Z"
            fill="#CBD5E1"
            opacity="0.45"
          />
          <path
            d="M0,62 C420,120 780,10 1200,70 L1200,120 L0,120 Z"
            fill="#334155"
          />
        </svg>
      </div>
    </div>
  );
};

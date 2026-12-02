import React from "react";
import { InvoiceData } from "@/types/invoice";
import { formatCurrency, formatDate } from "@/lib/utils";
import { isLightHexColor } from "@/lib/colorContrast";

interface TemplateProps {
  invoice: InvoiceData;
  accentColor?: string;
}

export const RoyalBlueTemplate: React.FC<TemplateProps> = ({ invoice }) => {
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

  const bannerBg = logoAreaBgColor || "#00338D";
  const lightBanner = isLightHexColor(bannerBg);
  const headerPrimary = lightBanner ? "text-[#0F172A]" : "text-white";
  const headerSecondary = lightBanner ? "text-[#475569]" : "text-blue-100";
  const logoFrameBg = lightBanner ? "bg-black/5 border border-black/10" : "bg-white/15";

  return (
    <div
      style={{ backgroundColor: bannerBg }}
      className="w-full text-neutral-900 font-sans min-h-[900px] flex flex-col justify-between p-6 md:p-8"
    >
      {/* Top Banner Header (supports custom Logo/Header background color) */}
      <div
        data-invoice-cat="header"
        className={`flex justify-between items-start ${headerPrimary} pb-6 px-4 gap-4`}
      >
        <div className="min-w-0">
          <h1 data-invoice-text="title" className="text-4xl md:text-5xl font-extrabold tracking-tight">
            Invoice
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-2.5">
            {business.logoUrl ? (
              <div data-invoice-cat="logo" className="inline-block">
                <div
                  className={`${logoFrameBg} p-1.5 rounded-lg flex items-center justify-center max-h-16 max-w-[180px]`}
                >
                  <img
                    src={business.logoUrl}
                    alt={business.businessName}
                    data-invoice-logo="true"
                    className="max-h-9 max-w-full object-contain"
                  />
                </div>
              </div>
            ) : null}
            <span data-invoice-text="business-name" className="font-bold text-sm tracking-wide">
              {business.businessName}
            </span>
          </div>
        </div>

        <div data-invoice-text="business-details" className={`text-right text-xs ${headerSecondary} space-y-1 shrink-0 max-w-[240px]`}>
          <p className={`font-bold text-sm ${headerPrimary}`}>Professional Document</p>
          {business.address && (
            <p className="whitespace-pre-line text-[11px] opacity-90">{business.address}</p>
          )}
          {business.phone && <p>{business.phone}</p>}
          {business.email && <p>{business.email}</p>}
          {business.website && <p>{business.website}</p>}
        </div>
      </div>

      {/* Main White Card Container */}
      <div className="bg-white rounded-t-2xl p-6 md:p-10 flex-1 flex flex-col justify-between shadow-lg">
        <div>
          {/* Metadata Split */}
          <div data-invoice-cat="body" className="grid grid-cols-2 gap-8 pb-8 border-b border-neutral-200 text-xs">
            <div>
              <span className="font-bold text-neutral-900 block mb-2 text-sm">
                Invoice Details
              </span>
              <div data-invoice-text="invoice-meta" className="space-y-1.5 text-neutral-700">
                <div className="flex">
                  <span className="w-28 font-semibold text-neutral-900">Invoice #</span>
                  <span data-invoice-text="inv-number" className="font-mono">{invoiceNumber}</span>
                </div>
                <div className="flex">
                  <span className="w-28 font-semibold text-neutral-900">Date of Issue</span>
                  <span data-invoice-text="inv-date">{formatDate(invoiceDate)}</span>
                </div>
                <div className="flex">
                  <span className="w-28 font-semibold text-neutral-900">Due Date</span>
                  <span data-invoice-text="inv-due">{formatDate(dueDate)}</span>
                </div>
              </div>
            </div>

            <div>
              <span data-invoice-text="client-title" className="font-bold text-neutral-900 block mb-2 text-sm">
                BILL TO
              </span>
              <p data-invoice-text="client-name" className="font-bold text-neutral-900">{customer?.name || "Client"}</p>
              <div data-invoice-text="client-details">
                {customer?.companyName && (
                  <p className="font-semibold text-neutral-700">{customer.companyName}</p>
                )}
                {customer?.address && (
                  <p className="whitespace-pre-line text-neutral-600 mt-0.5">
                    {customer.address}
                  </p>
                )}
                {customer?.email && <p className="text-neutral-600">{customer.email}</p>}
              </div>
            </div>
          </div>

          {/* 4-Column Clean Table */}
          <div data-invoice-cat="table" className="py-6 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr data-invoice-text="table-head" className="border-b-2 border-neutral-900 text-[11px] font-bold text-neutral-900 uppercase tracking-wider">
                  <th className="py-2.5 px-2">ITEM/SERVICE</th>
                  <th className="py-2.5 px-2 text-center w-20">QTY/HRS</th>
                  <th className="py-2.5 px-2 text-right w-24">RATE</th>
                  <th className="py-2.5 px-2 text-right w-28">AMOUNT</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {items.map((item, index) => (
                  <tr key={index}>
                    <td data-invoice-text="table-desc" className="py-3.5 px-2">
                      <p className="font-semibold text-neutral-900">{item.description}</p>
                    </td>
                    <td data-invoice-text="table-qty" className="py-3.5 px-2 text-center font-mono text-neutral-600">
                      {item.quantity} {item.unit || ""}
                    </td>
                    <td data-invoice-text="table-price" className="py-3.5 px-2 text-right font-mono text-neutral-600">
                      {formatCurrency(item.unitPrice, currency)}
                    </td>
                    <td data-invoice-text="table-amount" className="py-3.5 px-2 text-right font-mono font-bold text-neutral-900">
                      {formatCurrency(item.lineTotal, currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Bottom Financial & Terms Grid */}
          <div data-invoice-cat="total" className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4 border-t border-neutral-200 text-xs">
            <div className="space-y-4">
              <div>
                <span className="font-bold uppercase tracking-wider text-neutral-900 block mb-1">
                  TERMS
                </span>
                <p data-invoice-text="payment-terms" className="text-neutral-600 text-[11px] leading-relaxed">
                  {paymentTerms || "Payment due within terms of invoice date. Accepted payment methods: check, credit card, or ACH transfer."}
                </p>
              </div>

              {(notes || business.bankDetails) && (
                <div>
                  <span className="font-bold uppercase tracking-wider text-neutral-900 block mb-1">
                    CONDITIONS / INSTRUCTIONS
                  </span>
                  {notes && <p data-invoice-text="notes" className="text-neutral-600 text-[11px] mb-1">{notes}</p>}
                  {business.bankDetails && (
                    <p data-invoice-text="bank-details" className="font-mono text-[10px] text-neutral-700 whitespace-pre-line bg-neutral-50 p-2 rounded border border-neutral-200">
                      {business.bankDetails}
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="space-y-2 max-w-xs ml-auto w-full">
              <div data-invoice-text="subtotal" className="flex justify-between text-neutral-700 font-semibold">
                <span>Sub Total</span>
                <span className="font-mono">{formatCurrency(subtotal, currency)}</span>
              </div>

              {discount > 0 && (
                <div data-invoice-text="discount" className="flex justify-between text-emerald-700 font-semibold">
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
                <div data-invoice-text="tax" className="flex justify-between text-neutral-700">
                  <span>Tax ({taxRate}%)</span>
                  <span className="font-mono">+{formatCurrency(taxTotal, currency)}</span>
                </div>
              )}

              <div
                data-invoice-text="grand-total"
                className="flex justify-between py-2 border-t-2 border-b-2 border-neutral-900 font-extrabold text-base text-neutral-900"
              >
                <span className="uppercase tracking-wider">TOTAL</span>
                <span className="font-mono text-lg">{formatCurrency(total, currency)}</span>
              </div>

              {amountPaid > 0 && (
                <>
                  <div className="flex justify-between text-emerald-700 font-semibold pt-1">
                    <span>Advance Paid</span>
                    <span className="font-mono">-{formatCurrency(amountPaid, currency)}</span>
                  </div>
                  <div className="flex justify-between py-2 px-3 rounded-lg bg-[#00338D] text-white font-extrabold text-sm">
                    <span className="uppercase tracking-wider">Balance Due</span>
                    <span className="font-mono">{formatCurrency(balanceDue, currency)}</span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Card Footer Brand Bar */}
        <div className="pt-8 border-t border-neutral-100 flex justify-between items-center text-[10px] text-neutral-400 font-mono">
          <span>{business.businessName} &bull; Official Instrument</span>
          <span>Powered by Buno</span>
        </div>
      </div>
    </div>
  );
};

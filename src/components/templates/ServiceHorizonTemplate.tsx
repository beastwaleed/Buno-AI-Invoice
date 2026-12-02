import React from "react";
import { InvoiceData } from "@/types/invoice";
import { formatCurrency, formatDate } from "@/lib/utils";
import { isLightHexColor } from "@/lib/colorContrast";

interface TemplateProps {
  invoice: InvoiceData;
  accentColor?: string;
}

export const ServiceHorizonTemplate: React.FC<TemplateProps> = ({ invoice }) => {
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

  const bandColor = logoAreaBgColor || "#3B66F5";
  const lightFooter = isLightHexColor(bandColor);
  const footerPrimary = lightFooter ? "text-[#0F172A]" : "text-white";
  const footerMuted = lightFooter ? "text-[#475569]" : "text-white/90";
  const accentTextColor = lightFooter ? "#2563EB" : bandColor;

  return (
    <div className="w-full bg-white text-[#111827] font-sans min-h-[920px] flex flex-col justify-between overflow-hidden">
      <div>
        {/* Crisp White Top Header */}
        <div data-invoice-cat="header" className="px-10 md:px-14 pt-12 pb-6">
          <h1 data-invoice-text="title" className="text-5xl font-black tracking-tight text-black uppercase">
            INVOICE
          </h1>
          <div className="flex justify-between items-center mt-4 text-xs font-mono text-neutral-700">
            <span data-invoice-text="inv-number">NO. {invoiceNumber}</span>
            <span data-invoice-text="inv-date">DATE {formatDate(invoiceDate)}</span>
          </div>
        </div>

        {/* Full-Width Cobalt Horizon Accent Band */}
        <div
          style={{ backgroundColor: logoAreaBgColor ? bandColor : "#3B66F5" }}
          className="w-full h-3.5"
        />

        {/* Table Section */}
        <div data-invoice-cat="table" className="px-10 md:px-14 pt-10 pb-6">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr
                data-invoice-text="table-head"
                style={{ borderBottomColor: accentTextColor }}
                className="border-b-2 text-sm font-bold text-black"
              >
                <th className="py-3 pr-3">Description</th>
                <th className="py-3 px-3 text-center w-24">Price</th>
                <th className="py-3 px-3 text-center w-24">Quantity</th>
                <th
                  style={{ color: accentTextColor }}
                  className="py-3 pl-3 text-right w-28"
                >
                  Total
                </th>
              </tr>
            </thead>
            <tbody
              style={{ borderBottomColor: accentTextColor }}
              className="border-b-2"
            >
              {items.map((item, idx) => (
                <tr key={idx}>
                  <td data-invoice-text="table-desc" className="py-4 pr-3 text-sm font-medium text-neutral-900">
                    {item.description}
                  </td>
                  <td data-invoice-text="table-price" className="py-4 px-3 text-center font-mono text-sm text-neutral-700">
                    {formatCurrency(item.unitPrice, currency)}
                  </td>
                  <td data-invoice-text="table-qty" className="py-4 px-3 text-center font-mono text-sm text-neutral-700">
                    {item.quantity}
                  </td>
                  <td
                    data-invoice-text="table-amount"
                    style={{ color: accentTextColor }}
                    className="py-4 pl-3 text-right font-mono text-sm font-semibold"
                  >
                    {formatCurrency(item.lineTotal, currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Summary Row (Total, Discount, Tax, Advance Paid, Balance Due) */}
          <div data-invoice-cat="total" className="pt-4 flex justify-end">
            <div className="w-full sm:w-72 space-y-1.5 text-xs">
              {(discount > 0 || taxRate > 0 || amountPaid > 0) && (
                <div data-invoice-text="subtotal" className="flex justify-between text-neutral-600">
                  <span>Subtotal</span>
                  <span className="font-mono">{formatCurrency(subtotal, currency)}</span>
                </div>
              )}

              {discount > 0 && (
                <div data-invoice-text="discount" className="flex justify-between text-emerald-700 font-medium">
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
                style={{ color: accentTextColor }}
                className="flex justify-between items-center font-bold text-base pt-1"
              >
                <span>Total</span>
                <span className="font-mono">{formatCurrency(total, currency)}</span>
              </div>

              {amountPaid > 0 && (
                <>
                  <div className="flex justify-between text-emerald-700 font-semibold">
                    <span>Advance Paid</span>
                    <span className="font-mono">-{formatCurrency(amountPaid, currency)}</span>
                  </div>
                  <div className="flex justify-between items-center pt-1.5 border-t border-neutral-300 font-black text-sm text-black">
                    <span>Balance Due</span>
                    <span className="font-mono">{formatCurrency(balanceDue, currency)}</span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Billed To & Payment Details Two-Column Block */}
        <div data-invoice-cat="body" className="px-10 md:px-14 py-6 grid grid-cols-1 sm:grid-cols-2 gap-10 text-xs">
          <div>
            <h2
              data-invoice-text="client-title"
              style={{ borderBottomColor: accentTextColor }}
              className="font-extrabold uppercase tracking-wider text-xs text-black pb-1.5 border-b mb-3"
            >
              BILLED TO
            </h2>
            <p data-invoice-text="client-name" className="font-semibold text-neutral-900">
              {customer?.name || "Client"}
            </p>
            <div data-invoice-text="client-details" className="text-neutral-600 space-y-0.5 mt-0.5 leading-relaxed">
              {customer?.companyName && <p>{customer.companyName}</p>}
              {customer?.address && <p className="whitespace-pre-line">{customer.address}</p>}
              {customer?.email && <p>{customer.email}</p>}
            </div>
          </div>

          <div>
            <h2
              style={{ borderBottomColor: accentTextColor }}
              className="font-extrabold uppercase tracking-wider text-xs text-black pb-1.5 border-b mb-3"
            >
              PAYMENT DETAILS
            </h2>
            <div className="text-neutral-700 space-y-1.5 leading-relaxed">
              {business.bankDetails ? (
                <p data-invoice-text="bank-details" className="font-mono text-[11px] whitespace-pre-line">
                  {business.bankDetails}
                </p>
              ) : (
                <p>Payment Terms: {paymentTerms || "Net 14 Days"}</p>
              )}
              {dueDate && (
                <p data-invoice-text="inv-due">
                  <strong className="text-black">Due Date:</strong> {formatDate(dueDate)}
                </p>
              )}
              {notes && (
                <p data-invoice-text="notes" className="italic text-neutral-500 pt-0.5">
                  {notes}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Signature Full-Width Footer Band containing Business Logo & Address (Customizable Background) */}
      <div
        style={{ backgroundColor: bandColor }}
        className={`px-10 md:px-14 py-7 mt-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 ${footerPrimary}`}
      >
        <div className="flex flex-col items-start gap-2.5">
          {business.logoUrl && (
            <div data-invoice-cat="logo" className="inline-block">
              <img
                src={business.logoUrl}
                alt={business.businessName}
                data-invoice-logo="true"
                className="max-h-12 w-auto object-contain"
              />
            </div>
          )}
          <span data-invoice-text="business-name" className={`text-2xl font-extrabold tracking-tight ${footerPrimary}`}>
            {business.businessName}
          </span>
        </div>

        <div data-invoice-text="business-details" className={`text-left sm:text-right text-xs space-y-1 ${footerMuted}`}>
          {business.phone && <p>{business.phone}</p>}
          {business.address && <p className="whitespace-pre-line">{business.address}</p>}
          {business.email && <p>{business.email}</p>}
        </div>
      </div>
    </div>
  );
};

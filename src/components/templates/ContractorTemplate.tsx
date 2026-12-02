import React from "react";
import { InvoiceData } from "@/types/invoice";
import { formatCurrency, formatDate } from "@/lib/utils";
import { isLightHexColor } from "@/lib/colorContrast";

interface TemplateProps {
  invoice: InvoiceData;
  accentColor?: string;
}

export const ContractorTemplate: React.FC<TemplateProps> = ({ invoice }) => {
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
    <div className="w-full bg-white text-[#111111] p-8 md:p-12 font-sans min-h-[920px] flex flex-col justify-between">
      <div>
        {/* Top Monochrome Brand Header */}
        <div
          data-invoice-cat="header"
          style={logoAreaBgColor ? { backgroundColor: logoAreaBgColor } : undefined}
          className={`flex justify-between items-start pb-6 border-b border-neutral-800 gap-6 ${
            logoAreaBgColor
              ? `p-5 rounded-xl mb-2 border-b-0 ${lightLogoBg ? "text-[#111111]" : "text-white"}`
              : ""
          }`}
        >
          <div className="space-y-2 min-w-0">
            <div className="flex items-center gap-3">
              {business.logoUrl ? (
                <div data-invoice-cat="logo" className="shrink-0">
                  <img
                    src={business.logoUrl}
                    alt={business.businessName}
                    data-invoice-logo="true"
                    className="h-9 w-auto object-contain"
                  />
                </div>
              ) : (
                <div
                  className={`w-7 h-7 flex items-center justify-center font-black text-xs shrink-0 ${
                    lightLogoBg ? "bg-black text-white" : "bg-white text-black"
                  }`}
                >
                  {business.businessName?.charAt(0) || "B"}
                </div>
              )}
              <span
                data-invoice-text="business-name"
                className="text-xl font-black tracking-tight break-words"
              >
                {business.businessName || "Contractor"}
              </span>
            </div>

            <div
              data-invoice-text="business-details"
              className={`text-[11px] space-y-0.5 leading-snug ${
                lightLogoBg ? "text-neutral-600" : "text-white/80"
              }`}
            >
              {business.phone && <p>{business.phone}</p>}
              {business.email && <p>{business.email}</p>}
              {business.address && <p className="whitespace-pre-line">{business.address}</p>}
            </div>
          </div>

          <div className="text-right shrink-0">
            <h1 data-invoice-text="title" className="text-5xl font-black tracking-tight leading-none">
              Invoice
            </h1>
            <p
              data-invoice-text="inv-number"
              className={`text-xl font-mono font-medium mt-1.5 ${
                lightLogoBg ? "text-neutral-800" : "text-white/90"
              }`}
            >
              #{invoiceNumber}
            </p>
            <p
              data-invoice-text="inv-date"
              className={`text-[11px] mt-1 ${
                lightLogoBg ? "text-neutral-500" : "text-white/75"
              }`}
            >
              Issued: {formatDate(invoiceDate)}
            </p>
          </div>
        </div>

        {/* Billing To 2-Column Block */}
        <div data-invoice-cat="body" className="py-6 text-xs">
          <h2 data-invoice-text="client-title" className="font-bold text-sm text-neutral-900 mb-3">
            Billing To:
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-1.5 text-neutral-700">
            <div className="space-y-1">
              <p>
                <strong className="text-neutral-900">Client&apos;s name:</strong>{" "}
                <span data-invoice-text="client-name">{customer?.name || "Client"}</span>
              </p>
              {customer?.address && (
                <p>
                  <strong className="text-neutral-900">Address:</strong>{" "}
                  <span data-invoice-text="client-details">{customer.address}</span>
                </p>
              )}
              <p>
                <strong className="text-neutral-900">Payment Terms:</strong>{" "}
                <span data-invoice-text="payment-terms">{paymentTerms || `Due ${formatDate(dueDate)}`}</span>
              </p>
            </div>

            <div className="space-y-1">
              {customer?.phone && (
                <p>
                  <strong className="text-neutral-900">Phone:</strong> {customer.phone}
                </p>
              )}
              {customer?.email && (
                <p>
                  <strong className="text-neutral-900">Email:</strong> {customer.email}
                </p>
              )}
              {business.bankDetails && (
                <p>
                  <strong className="text-neutral-900">Bank Details:</strong>{" "}
                  <span data-invoice-text="bank-details" className="font-mono text-[11px]">
                    {business.bankDetails.split("\n")[0]}
                  </span>
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Solid Black Header Table */}
        <div data-invoice-cat="table" className="my-2">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr data-invoice-text="table-head" className="bg-black text-white font-bold text-xs">
                <th className="py-2.5 px-4">Description</th>
                <th className="py-2.5 px-3 text-right w-24">Price</th>
                <th className="py-2.5 px-3 text-center w-16">QTY</th>
                <th className="py-2.5 px-4 text-right w-28">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-400 border-b border-neutral-800">
              {items.map((item, idx) => (
                <tr key={idx}>
                  <td data-invoice-text="table-desc" className="py-3.5 px-4 text-neutral-800 font-medium">
                    {item.description}
                  </td>
                  <td data-invoice-text="table-price" className="py-3.5 px-3 text-right font-mono text-neutral-700">
                    {formatCurrency(item.unitPrice, currency)}
                  </td>
                  <td data-invoice-text="table-qty" className="py-3.5 px-3 text-center font-mono text-neutral-700">
                    {item.quantity}
                  </td>
                  <td data-invoice-text="table-amount" className="py-3.5 px-4 text-right font-mono font-semibold text-neutral-900">
                    {formatCurrency(item.lineTotal, currency)}
                  </td>
                </tr>
              ))}
              {Array.from({ length: Math.max(0, 4 - items.length) }).map((_, i) => (
                <tr key={`pad-${i}`} className="h-9">
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Right-Aligned Summary */}
        <div data-invoice-cat="total" className="flex justify-end pt-5">
          <div className="w-64 space-y-1.5 text-xs">
            <div data-invoice-text="subtotal" className="flex justify-between text-neutral-600">
              <span className="uppercase tracking-wider">SUBTOTAL</span>
              <span className="font-mono">{formatCurrency(subtotal, currency)}</span>
            </div>

            {discount > 0 && (
              <div data-invoice-text="discount" className="flex justify-between text-emerald-700">
                <span className="uppercase tracking-wider">DISCOUNT</span>
                <span className="font-mono">
                  -{formatCurrency(
                    discountType === "percentage" ? (subtotal * discount) / 100 : discount,
                    currency
                  )}
                </span>
              </div>
            )}

            <div data-invoice-text="tax" className="flex justify-between text-neutral-600">
              <span className="uppercase tracking-wider">
                TAX {taxRate > 0 ? `(${taxRate}%)` : ""}
              </span>
              <span className="font-mono">{formatCurrency(taxTotal, currency)}</span>
            </div>

            <div data-invoice-text="grand-total" className="flex justify-between pt-2 border-t border-neutral-300 font-black text-sm text-black">
              <span className="uppercase tracking-wider">TOTAL</span>
              <span className="font-mono">{formatCurrency(total, currency)}</span>
            </div>

            {amountPaid > 0 && (
              <>
                <div className="flex justify-between text-emerald-700 font-semibold pt-0.5">
                  <span className="uppercase tracking-wider">ADVANCE PAID</span>
                  <span className="font-mono">-{formatCurrency(amountPaid, currency)}</span>
                </div>
                <div className="flex justify-between py-2 px-3 bg-black text-white font-bold text-sm rounded">
                  <span className="uppercase tracking-wider">BALANCE DUE</span>
                  <span className="font-mono">{formatCurrency(balanceDue, currency)}</span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Terms & Footer Rule */}
      <div className="pt-10 space-y-6">
        <div data-invoice-cat="total" className="text-xs space-y-1.5">
          <h3 className="font-black uppercase tracking-wider text-neutral-900">
            TERMS &amp; CONDITIONS:
          </h3>
          <p data-invoice-text="notes" className="text-neutral-600 leading-relaxed max-w-xl">
            {notes ||
              paymentTerms ||
              "Payment is due within agreed terms. Please include the invoice reference number with all remittances."}
          </p>
        </div>

        <div className="border-t border-neutral-800 pt-3 flex justify-between items-center text-[11px] font-bold text-neutral-900">
          <span>{business.email || business.businessName}</span>
          <span>{business.website || business.phone || ""}</span>
        </div>
      </div>
    </div>
  );
};

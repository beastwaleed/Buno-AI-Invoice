import React from "react";
import { InvoiceData } from "@/types/invoice";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Phone, Mail, MapPin } from "lucide-react";

interface TemplateProps {
  invoice: InvoiceData;
  accentColor?: string;
}

export const AmberGridTemplate: React.FC<TemplateProps> = ({ invoice }) => {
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
    logoAreaBgColor,
    business,
    customer,
    items,
  } = invoice;

  return (
    <div className="w-full bg-white text-neutral-900 p-8 md:p-12 font-sans min-h-[900px] flex flex-col justify-between">
      <div>
        {/* Top Header */}
        <div data-invoice-cat="header" className="pb-6">
          <div className="max-w-lg">
            {business.logoUrl ? (
              <div
                data-invoice-cat="logo"
                style={logoAreaBgColor ? { backgroundColor: logoAreaBgColor } : undefined}
                className={`inline-block mb-3 ${logoAreaBgColor ? "p-2 rounded-lg" : ""}`}
              >
                <img
                  src={business.logoUrl}
                  alt={business.businessName}
                  data-invoice-logo="true"
                  className="h-10 w-auto object-contain max-w-[160px]"
                />
              </div>
            ) : null}
            <h1 data-invoice-text="title" className="text-4xl font-extrabold text-neutral-900 tracking-tight">
              Invoice
            </h1>
            <p data-invoice-text="business-name" className="text-xs font-semibold text-neutral-600 mt-0.5">
              {business.businessName}
            </p>

            <div data-invoice-cat="body" className="mt-4 space-y-2 text-xs text-neutral-700">
              <div className="flex items-center gap-2">
                <span className="w-24 font-medium text-neutral-600">Date:</span>
                <span data-invoice-text="inv-date" className="border-b border-neutral-400 pb-0.5 px-2 font-mono flex-1">
                  {formatDate(invoiceDate)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-24 font-medium text-neutral-600">Invoice number:</span>
                <span data-invoice-text="inv-number" className="border-b border-neutral-400 pb-0.5 px-2 font-mono flex-1">
                  {invoiceNumber}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-24 font-medium text-neutral-600">Billed to:</span>
                <span data-invoice-text="client-name" className="border-b border-neutral-400 pb-0.5 px-2 font-medium flex-1">
                  {customer?.name || "Client"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Boxed Grid Table with Yellow Header */}
        <div data-invoice-cat="table" className="my-6 border-2 border-neutral-900">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr data-invoice-text="table-head" className="bg-[#FFD700] text-neutral-900 font-bold uppercase tracking-wider text-[11px] border-b-2 border-neutral-900">
                <th className="py-2.5 px-3 border-r-2 border-neutral-900">Description</th>
                <th className="py-2.5 px-3 border-r-2 border-neutral-900 text-center w-16">Qty</th>
                <th className="py-2.5 px-3 border-r-2 border-neutral-900 text-right w-24">Price</th>
                <th className="py-2.5 px-3 text-right w-28">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y border-neutral-900 divide-neutral-900">
              {items.map((item, index) => (
                <tr key={index} className="border-b border-neutral-900">
                  <td data-invoice-text="table-desc" className="py-3 px-3 border-r border-neutral-900 font-medium text-neutral-900">
                    {item.description}
                  </td>
                  <td data-invoice-text="table-qty" className="py-3 px-3 border-r border-neutral-900 text-center font-mono">
                    {item.quantity}
                  </td>
                  <td data-invoice-text="table-price" className="py-3 px-3 border-r border-neutral-900 text-right font-mono whitespace-nowrap">
                    {formatCurrency(item.unitPrice, currency)}
                  </td>
                  <td data-invoice-text="table-amount" className="py-3 px-3 text-right font-mono font-bold text-neutral-900 whitespace-nowrap">
                    {formatCurrency(item.lineTotal, currency)}
                  </td>
                </tr>
              ))}
              {Array.from({ length: Math.max(0, 5 - items.length) }).map((_, i) => (
                <tr key={`empty-${i}`} className="border-b border-neutral-900 h-8">
                  <td className="border-r border-neutral-900"></td>
                  <td className="border-r border-neutral-900"></td>
                  <td className="border-r border-neutral-900"></td>
                  <td></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Payment Method (Left) + Boxed Financial & Advance Paid Summary (Right) */}
        <div className="flex justify-between items-start gap-8 my-5">
          {/* Payment Method Section */}
          <div data-invoice-cat="body" className="flex-1 min-w-0 max-w-[320px] pt-1 text-left text-xs space-y-1.5 text-neutral-800">
            <span className="font-bold uppercase tracking-wider text-[11px] text-neutral-900 inline-block border-b-2 border-[#FFD700] pb-0.5">
              Payment Method:
            </span>
            {business.bankDetails ? (
              <p data-invoice-text="bank-details" className="whitespace-pre-line font-mono text-[11px] leading-relaxed text-neutral-700">
                {business.bankDetails}
              </p>
            ) : (
              <p data-invoice-text="bank-details" className="font-mono text-[11px] text-neutral-700">
                Bank Wire / Direct Transfer
              </p>
            )}
          </div>

          {/* Boxed Financial & Advance Paid Summary */}
          <div data-invoice-cat="total" className="flex flex-col items-end gap-2 shrink-0">
            {(discount > 0 || taxRate > 0 || amountPaid > 0) && (
              <div className="w-72 space-y-1 text-xs px-1">
                <div data-invoice-text="subtotal" className="flex justify-between text-neutral-700">
                  <span>Subtotal:</span>
                  <span className="font-mono">{formatCurrency(subtotal, currency)}</span>
                </div>
                {discount > 0 && (
                  <div data-invoice-text="discount" className="flex justify-between text-emerald-700 font-medium">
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
                  <div data-invoice-text="tax" className="flex justify-between text-neutral-700">
                    <span>Tax ({taxRate}%):</span>
                    <span className="font-mono">+{formatCurrency(taxTotal, currency)}</span>
                  </div>
                )}
              </div>
            )}

            <div data-invoice-text="grand-total" className="flex border-2 border-neutral-900 w-72">
              <div className="bg-[#FFD700] px-4 py-2 text-xs font-bold text-neutral-900 uppercase tracking-wider border-r-2 border-neutral-900 flex items-center flex-1">
                Total :
              </div>
              <div className="px-4 py-2 font-mono font-bold text-base text-neutral-900 text-right flex items-center justify-end">
                {formatCurrency(total, currency)}
              </div>
            </div>

            {amountPaid > 0 && (
              <div className="w-72 border-2 border-neutral-900 divide-y-2 divide-neutral-900 text-xs">
                <div className="flex justify-between px-4 py-1.5 bg-neutral-50 text-emerald-700 font-semibold">
                  <span>Advance Paid:</span>
                  <span className="font-mono">-{formatCurrency(amountPaid, currency)}</span>
                </div>
                <div className="flex justify-between px-4 py-2 bg-neutral-900 text-white font-bold text-sm">
                  <span className="uppercase tracking-wider">Balance Due:</span>
                  <span className="font-mono">{formatCurrency(balanceDue, currency)}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer: Thank You & Contact Info */}
      <div className="pt-8 grid grid-cols-2 gap-8 items-end border-t border-neutral-200 mt-12">
        <div>
          <h2 className="text-xl font-black uppercase text-neutral-900 tracking-tight">
            THANK YOU
          </h2>
          <div className="mt-3 space-y-1.5 text-xs text-neutral-700">
            {business.phone && (
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-neutral-900" />
                <span>{business.phone}</span>
              </div>
            )}
            {business.email && (
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-neutral-900" />
                <span>{business.email}</span>
              </div>
            )}
            {business.address && (
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-neutral-900" />
                <span>{business.address}</span>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-3">
          <div data-invoice-text="notes" className="border-b border-neutral-400 pb-1 text-xs text-neutral-500 italic">
            {notes || "Payment is appreciated within terms."}
          </div>
          <div className="border-b border-neutral-400 h-4"></div>
          <div className="border-b border-neutral-400 h-4"></div>
        </div>
      </div>
    </div>
  );
};

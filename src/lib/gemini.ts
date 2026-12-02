import { GoogleGenerativeAI } from "@google/generative-ai";
import { z } from "zod";

const apiKey = process.env.GEMINI_API_KEY || "";
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

// Verified fast low-latency Gemini Flash models ordered by speed & availability
const CANDIDATE_MODELS = [
  "gemini-flash-lite-latest",
  "gemini-3.5-flash-lite",
  "gemini-3-flash-preview",
];

const MODEL_TIMEOUT_MS = 4500;

async function generateWithFallback(
  systemPrompt: string,
  userPrompt: string,
  jsonMode: boolean = false
): Promise<string> {
  if (!genAI) throw new Error("No Gemini client initialized");

  let lastError: any = null;
  for (const modelName of CANDIDATE_MODELS) {
    try {
      const model = genAI.getGenerativeModel({
        model: modelName,
        generationConfig: {
          temperature: 0.1,
          ...(jsonMode ? { responseMimeType: "application/json" } : {}),
        },
      });

      const responsePromise = model.generateContent([systemPrompt, userPrompt]);
      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error(`Timeout (${MODEL_TIMEOUT_MS}ms) on ${modelName}`)), MODEL_TIMEOUT_MS)
      );

      const result = await Promise.race([responsePromise, timeoutPromise]);
      const text = result.response.text().trim();
      if (text) return text;
    } catch (e: any) {
      lastError = e;
      const msg = String(e?.message || "");
      const status = e?.status;
      if (
        status === 404 ||
        status === 429 ||
        status === 503 ||
        status === 500 ||
        msg.includes("503") ||
        msg.includes("404") ||
        msg.includes("429") ||
        msg.includes("Timeout") ||
        msg.includes("fetch")
      ) {
        continue;
      }
      throw e;
    }
  }
  throw lastError || new Error("All Gemini models failed");
}

const optionalTrimmedString = z
  .string()
  .nullish()
  .transform((v) => (v && v.trim() ? v.trim() : undefined));

export const AIInvoiceSchema = z.object({
  customerName: z
    .string()
    .nullish()
    .transform((v) => (v && v.trim() ? v.trim() : "Valued Client")),
  customerCompany: optionalTrimmedString,
  customerEmail: optionalTrimmedString,
  customerPhone: optionalTrimmedString,
  customerAddress: optionalTrimmedString,
  currency: z
    .string()
    .nullish()
    .transform((v) => (v && v.trim() ? v.trim().toUpperCase().slice(0, 5) : "USD")),
  invoiceNumber: optionalTrimmedString,
  invoiceDate: optionalTrimmedString,
  dueDate: optionalTrimmedString,
  paymentTerms: optionalTrimmedString,
  taxRate: z.coerce.number().min(0).max(100).catch(0),
  discount: z.coerce.number().min(0).catch(0),
  discountType: z
    .enum(["percentage", "fixed"])
    .nullish()
    .transform((v) => v || "fixed"),
  amountPaid: z.coerce.number().min(0).catch(0),
  notes: optionalTrimmedString,
  items: z
    .array(
      z.object({
        description: z
          .string()
          .nullish()
          .transform((v) => (v && v.trim() ? v.trim() : "Service Item")),
        quantity: z.coerce.number().positive().catch(1),
        unit: z
          .string()
          .nullish()
          .transform((v) => (v && v.trim() ? v.trim() : "unit")),
        unitPrice: z.coerce.number().min(0).catch(0),
      })
    )
    .default([]),
});

export type AIInvoiceParsed = z.infer<typeof AIInvoiceSchema>;

/**
 * Resolves ISO YYYY-MM-DD dates from model strings (including relative phrases like "14 days").
 */
function normalizeDateField(raw?: string, fallbackDaysOffset?: number): string | undefined {
  if (!raw) {
    if (fallbackDaysOffset !== undefined) {
      const d = new Date();
      d.setDate(d.getDate() + fallbackDaysOffset);
      return d.toISOString().split("T")[0];
    }
    return undefined;
  }

  const trimmed = raw.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;

  const relMatch = trimmed.match(/(\d+)\s*(?:day|days|din|d)\b/i);
  if (relMatch) {
    const days = parseInt(relMatch[1], 10);
    if (!isNaN(days)) {
      const d = new Date();
      d.setDate(d.getDate() + days);
      return d.toISOString().split("T")[0];
    }
  }

  const parsed = new Date(trimmed);
  if (!isNaN(parsed.getTime())) {
    return parsed.toISOString().split("T")[0];
  }

  if (fallbackDaysOffset !== undefined) {
    const d = new Date();
    d.setDate(d.getDate() + fallbackDaysOffset);
    return d.toISOString().split("T")[0];
  }
  return undefined;
}

/**
 * 1. Prompt-to-Invoice: Extracts structured invoice data from natural language text
 */
export async function parsePromptToInvoice(
  prompt: string,
  userCurrency: string = "USD"
): Promise<AIInvoiceParsed> {
  if (!genAI) {
    return fallbackPromptParser(prompt, userCurrency);
  }

  const today = new Date().toISOString().split("T")[0];

  try {
    const systemPrompt = `You extract structured invoice fields from user text (English, Urdu, Roman Urdu, Hindi, Hinglish, Arabic, etc.) as strict raw JSON.
Today's date is ${today}. Default currency is "${userCurrency}".

Extraction rules:
- Extract every detail mentioned cleanly without inventing fake prices or fake items:
  - customerName: person or client name.
  - customerCompany: company/organization name if separate or mentioned.
  - customerEmail, customerPhone, customerAddress: extract if present, else null.
  - currency: 3-letter ISO code (PKR for rupay/rs/rupees/روپے unless Indian ₹/INR/lakh+India specified; USD for $/dollar; EUR for €/euro; GBP for £/pound; AED for dirham; SAR for riyal). Otherwise "${userCurrency}".
  - invoiceNumber: extract if explicitly mentioned (e.g. INV-204), else null.
  - invoiceDate: YYYY-MM-DD if mentioned, else "${today}".
  - dueDate: YYYY-MM-DD calculated relative to ${today} when phrases like "in 14 days", "15 din baad", "Net 30", or explicit dates are given.
  - paymentTerms: e.g., "Due in 14 days" or "Net 15" if mentioned, else null.
  - taxRate: tax percentage number (e.g., 18 for "18% GST" or "18% tax"), default 0.
  - discount: numeric discount value, default 0.
  - discountType: "percentage" if discount has "%" or "percent", otherwise "fixed".
  - amountPaid: numeric advance/deposit/paid amount if mentioned (e.g., "advance 10000", "paid 500", "deposit Rs 5000"), default 0.
  - notes: extract payment/special notes if mentioned, or concise thank-you note.
  - items: list EVERY item/service mentioned with exact quantity, unit, and unitPrice:
    * Convert number words ("50 hazar" / "50k" -> 50000, "1 lakh" -> 100000).
    * If user gives total for multiple items (e.g., "2 logos total 1000"), unitPrice is total/quantity (500). If rate/each ("2 logos at 500" or "2x Logo 500"), unitPrice is 500.

Return ONLY a JSON object matching:
{
  "customerName": string,
  "customerCompany": string | null,
  "customerEmail": string | null,
  "customerPhone": string | null,
  "customerAddress": string | null,
  "currency": string,
  "invoiceNumber": string | null,
  "invoiceDate": string | null,
  "dueDate": string | null,
  "paymentTerms": string | null,
  "taxRate": number,
  "discount": number,
  "discountType": "percentage" | "fixed",
  "amountPaid": number,
  "notes": string | null,
  "items": [{ "description": string, "quantity": number, "unit": string, "unitPrice": number }]
}`;

    const text = await generateWithFallback(
      systemPrompt,
      `User Prompt:\n${prompt}`,
      true
    );
    const cleanedText = text
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/```$/i, "")
      .trim();

    const rawJson = JSON.parse(cleanedText);
    const parsed = AIInvoiceSchema.parse(rawJson);

    return {
      ...parsed,
      currency: parsed.currency || userCurrency,
      invoiceDate: normalizeDateField(parsed.invoiceDate),
      dueDate: normalizeDateField(parsed.dueDate),
      items: parsed.items.length > 0 ? parsed.items : fallbackPromptParser(prompt, userCurrency).items,
    };
  } catch (error) {
    console.warn("Gemini API call failed or timed out, falling back to local extractor:", error);
    return fallbackPromptParser(prompt, userCurrency);
  }
}

/**
 * 2. Improve Item Description
 */
export async function improveDescription(rawDescription: string): Promise<string> {
  if (!genAI) {
    return `${rawDescription} — professional deliverable including QA review, documentation, and stakeholder alignment.`;
  }

  try {
    const prompt = `Rewrite this invoice item description to sound professional, crisp, and standard in B2B invoices. Keep it concise (1 to 2 short sentences). Output ONLY the improved description without quotes.\nOriginal: "${rawDescription}"`;

    const text = await generateWithFallback(
      "You are a concise B2B invoicing copywriter. Output only the improved description text.",
      prompt,
      false
    );
    return text.replace(/^["']|["']$/g, "");
  } catch {
    return `${rawDescription} — professional implementation and deliverable handover.`;
  }
}

/**
 * 3. Payment Reminder Writing
 */
export async function generatePaymentReminder(
  tone: "polite" | "whatsapp" | "friendly" | "firm",
  invoiceData: {
    invoiceNumber: string;
    customerName: string;
    totalFormatted: string;
    dueDateFormatted: string;
    businessName: string;
  }
): Promise<string> {
  if (!genAI) {
    switch (tone) {
      case "polite":
        return `Dear ${invoiceData.customerName},\n\nWe hope this message finds you well. This is a gentle reminder that invoice ${invoiceData.invoiceNumber} for the amount of ${invoiceData.totalFormatted} is due on ${invoiceData.dueDateFormatted}.\n\nPlease let us know if you need any additional details or assistance.\n\nWarm regards,\n${invoiceData.businessName}`;
      case "whatsapp":
        return `Hi ${invoiceData.customerName}! 👋 Hope you're doing well. Just a quick heads up regarding invoice ${invoiceData.invoiceNumber} (${invoiceData.totalFormatted}), due on ${invoiceData.dueDateFormatted}. Let us know if you need anything from our end! Thanks, ${invoiceData.businessName}`;
      case "friendly":
        return `Hey ${invoiceData.customerName},\n\nHope you're having a productive week! Just following up regarding invoice ${invoiceData.invoiceNumber} (${invoiceData.totalFormatted}) due on ${invoiceData.dueDateFormatted}.\n\nThank you so much for your partnership!\n\nBest,\n${invoiceData.businessName}`;
      case "firm":
        return `Attention: ${invoiceData.customerName},\n\nInvoice ${invoiceData.invoiceNumber} in the amount of ${invoiceData.totalFormatted} was due on ${invoiceData.dueDateFormatted} and is currently outstanding. Kindly remit payment at your earliest convenience or reply with payment confirmation.\n\nSincerely,\n${invoiceData.businessName}`;
    }
  }

  try {
    const prompt = `Draft a ${tone} payment reminder for:
Invoice Number: ${invoiceData.invoiceNumber}
Customer: ${invoiceData.customerName}
Amount: ${invoiceData.totalFormatted}
Due Date: ${invoiceData.dueDateFormatted}
Sender Business: ${invoiceData.businessName}

Tone requirements:
- polite: Courteous corporate email format
- whatsapp: Short, modern conversational message with emojis
- friendly: Warm and collaborative check-in
- firm: Professional, formal overdue reminder highlighting terms

Return ONLY the message body.`;

    const text = await generateWithFallback(
      "You are a professional receivables and billing manager.",
      prompt,
      false
    );
    return text;
  } catch {
    return `Dear ${invoiceData.customerName},\n\nThis is a reminder regarding invoice ${invoiceData.invoiceNumber} (${invoiceData.totalFormatted}) due on ${invoiceData.dueDateFormatted}.\n\nBest regards,\n${invoiceData.businessName}`;
  }
}

/**
 * Helper to expand shortcuts like "50k", "50 hazar", "1.5 lakh"
 */
function parseHumanNumber(raw: string): number {
  const clean = raw.toLowerCase().replace(/,/g, "").trim();
  const num = parseFloat(clean);
  if (isNaN(num)) return 0;
  if (/(?:hazar|hazaar|\bk\b)/i.test(clean)) return num * 1000;
  if (/lakh/i.test(clean)) return num * 100000;
  return num;
}

/**
 * High-accuracy deterministic fallback parser when Gemini is unreachable/unconfigured
 */
function fallbackPromptParser(prompt: string, defaultCurrency: string): AIInvoiceParsed {
  const p = prompt.toLowerCase();

  // Extract currency
  let currency = defaultCurrency;
  if (p.includes("usd") || p.includes("$") || p.includes("dollar")) currency = "USD";
  else if (p.includes("eur") || p.includes("€") || p.includes("euro")) currency = "EUR";
  else if (p.includes("gbp") || p.includes("£") || p.includes("pound")) currency = "GBP";
  else if (p.includes("pkr") || p.includes("rs") || p.includes("rupee") || p.includes("rupay") || p.includes("روپے")) currency = "PKR";
  else if (p.includes("inr") || p.includes("₹") || p.includes("lakh") || p.includes("gst")) currency = "INR";
  else if (p.includes("aed") || p.includes("dirham") || p.includes("درہم")) currency = "AED";
  else if (p.includes("sar") || p.includes("riyal") || p.includes("ریال")) currency = "SAR";

  // Extract email & phone
  const emailMatch = prompt.match(/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/);
  const phoneMatch = prompt.match(/(?:\+?\d[\d\s-]{7,15}\d)/);

  // Extract customer name
  let customerName = "Valued Client";
  const labelCustMatch = prompt.match(/(?:client|customer|bill to|billed to)\s*[:\-]\s*([^\n,;.]+)/i);
  const urduMatch = prompt.match(/([A-Za-z0-9\s&.-]+?)\s+(?:k liye|ke liye|kay liye)/i);
  const forMatch = prompt.match(/\b(?:for|to|naam)\s+([A-Z][A-Za-z0-9\s&.-]{1,40}?)(?=\s*(?:[,:.\n;]|\bat\b|\bwith\b|\bfor\b|\band\b|\d|$))/i);
  if (labelCustMatch && labelCustMatch[1].trim().length > 1) {
    customerName = labelCustMatch[1].trim();
  } else if (urduMatch && urduMatch[1].trim().length > 1) {
    customerName = urduMatch[1].replace(/^(?:create|make|generate|invoice|bill)\s+(?:an?\s+)?(?:invoice|bill)\s+(?:for\s+)?/i, "").trim();
  } else if (forMatch && forMatch[1].trim().length > 1) {
    customerName = forMatch[1].trim();
  }

  // Extract invoice number
  const invMatch = prompt.match(/\b(INV[-\s#]?\d+[A-Za-z0-9-]*)\b/i);

  // Extract tax
  let taxRate = 0;
  const taxMatch = prompt.match(/(\d+(?:\.\d+)?)\s*(?:%|percent)\s*(?:gst|vat|tax)\b|\btax\s*(?:of\s*)?(\d+(?:\.\d+)?)\s*%/i);
  if (taxMatch) {
    taxRate = parseFloat(taxMatch[1] || taxMatch[2]) || 0;
  }

  // Extract discount
  let discount = 0;
  let discountType: "percentage" | "fixed" = "fixed";
  const discMatch = prompt.match(/(\d+(?:,\d+)*(?:\.\d+)?)\s*(%|percent)?\s*discount|\bdiscount\s*(?:of\s*)?(?:rs|pkr|usd|\$|€|£)?\s*(\d+(?:,\d+)*(?:\.\d+)?)\s*(%|percent)?/i);
  if (discMatch) {
    discount = parseFloat((discMatch[1] || discMatch[3] || "0").replace(/,/g, "")) || 0;
    if (discMatch[2] || discMatch[4]) discountType = "percentage";
  }

  // Extract advance / amount paid
  let amountPaid = 0;
  const advMatch = prompt.match(/(?:advance(?:\s+paid|\s+payment)?|paid|deposit)\s*(?:of|:)?\s*(?:rs|pkr|usd|inr|\$|€|£)?\s*([\d,]+(?:\.\d+)?(?:\s*(?:k|hazar|lakh))?)/i);
  if (advMatch) {
    amountPaid = parseHumanNumber(advMatch[1]);
  }

  // Extract due date offset & payment terms
  let dueDate: string | undefined;
  let paymentTerms = "Due in 14 days";
  const dueDaysMatch = prompt.match(/(?:due\s*(?:in|date)?|net|baad)\s*(\d+)\s*(?:day|days|din)/i);
  if (dueDaysMatch) {
    const days = parseInt(dueDaysMatch[1], 10);
    dueDate = normalizeDateField(undefined, days);
    paymentTerms = `Due in ${days} days`;
  }

  // Extract multi-clause line items cleanly
  const items: AIInvoiceParsed["items"] = [];
  const cleanForItems = prompt
    .replace(emailMatch?.[0] || "", "")
    .replace(advMatch?.[0] || "", "")
    .replace(taxMatch?.[0] || "", "")
    .replace(discMatch?.[0] || "", "")
    .replace(dueDaysMatch?.[0] || "", "");

  const clauses = cleanForItems.split(/[,;\n]+|\band\b/i).map((s) => s.trim()).filter(Boolean);
  for (const clause of clauses) {
    const m = clause.match(
      /(?:(\d+)\s*[x×]?\s+)?([A-Za-z][A-Za-z0-9\s/&+-]{1,45}?)\s+(?:at|for|@|costing|each|ka|ke|of|-)?\s*(?:rs\.?|pkr|usd|inr|aed|sar|\$|€|£|₹)?\s*([\d,]+(?:\.\d+)?(?:\s*(?:k|hazar|lakh))?)/i
    );
    if (m) {
      const qty = m[1] ? Math.max(1, parseInt(m[1], 10)) : 1;
      const desc = m[2]
        .replace(/^(?:create|make|an?|the|invoice|bill|for)\s+/i, "")
        .trim();
      const price = parseHumanNumber(m[3]);
      if (desc && price > 0) {
        items.push({
          description: desc.charAt(0).toUpperCase() + desc.slice(1),
          quantity: qty,
          unit: qty > 1 ? "units" : "unit",
          unitPrice: price,
        });
      }
    }
  }

  if (items.length === 0) {
    items.push({
      description: prompt.trim().slice(0, 80) || "Professional Services",
      quantity: 1,
      unit: "project",
      unitPrice: 0,
    });
  }

  return {
    customerName,
    customerEmail: emailMatch?.[0],
    customerPhone: phoneMatch?.[0]?.trim(),
    currency,
    invoiceNumber: invMatch?.[1]?.toUpperCase(),
    dueDate,
    paymentTerms,
    taxRate,
    discount,
    discountType,
    amountPaid,
    notes: "Generated with Buno AI. Please review details before sending.",
    items,
  };
}

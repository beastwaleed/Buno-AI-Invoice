import { PDFDocument } from "pdf-lib";

export interface UnlockPdfResult {
  unlockedBlob: Blob;
  uint8Array: Uint8Array;
  pageCount: number;
  unlockedType: "permissions" | "password";
}

/**
 * Loads pdfjs-dist configured to use the local worker bundle (no external CDN dependency).
 */
async function loadPdfJs() {
  const pdfjsLib = await import("pdfjs-dist");
  if (typeof window !== "undefined") {
    pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.js";
  }
  return pdfjsLib;
}

/**
 * Checks if a PDF requires a user open password (vs unencrypted or owner/permissions-locked only).
 */
export async function inspectPdfProtection(
  file: File
): Promise<{ isProtected: boolean; requiresPassword: boolean }> {
  const arrayBuffer = await file.arrayBuffer();

  try {
    const doc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
    if (!doc.isEncrypted) {
      return { isProtected: false, requiresPassword: false };
    }
  } catch {
    // Fall through to pdfjs check
  }

  try {
    const pdfjsLib = await loadPdfJs();
    const loadingTask = pdfjsLib.getDocument({
      data: new Uint8Array(arrayBuffer),
      password: "",
    });
    const pdf = await loadingTask.promise;
    await pdf.destroy?.();
    // Owner-locked / permission-restricted PDF decryptable with empty user key
    return { isProtected: true, requiresPassword: false };
  } catch {
    return { isProtected: true, requiresPassword: true };
  }
}

/**
 * Automatically strips security restrictions and owner locks as soon as the PDF is provided,
 * without prompting the user for a password.
 */
export async function unlockPdfDocument(file: File): Promise<UnlockPdfResult> {
  const arrayBuffer = await file.arrayBuffer();

  // Path 1: Vector copy for unencrypted / non-stream-encrypted PDFs (preserves crisp vector text)
  let pdfLibDoc: PDFDocument | null = null;
  try {
    pdfLibDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
  } catch {
    pdfLibDoc = null;
  }

  if (pdfLibDoc && !pdfLibDoc.isEncrypted) {
    const cleanDoc = await PDFDocument.create();
    const pages = await cleanDoc.copyPages(pdfLibDoc, pdfLibDoc.getPageIndices());
    pages.forEach((p) => cleanDoc.addPage(p));
    const uint8Array = await cleanDoc.save();
    const unlockedBlob = new Blob([uint8Array as unknown as BlobPart], {
      type: "application/pdf",
    });
    return {
      unlockedBlob,
      uint8Array,
      pageCount: pages.length,
      unlockedType: "permissions",
    };
  }

  // Path 2: Decrypt owner-locked / permissions-locked / empty-user-password PDFs via pdfjs-dist
  const pdfjsLib = await loadPdfJs();

  let pdf: any;
  try {
    const loadingTask = pdfjsLib.getDocument({
      data: new Uint8Array(arrayBuffer),
      password: "",
    });
    pdf = await loadingTask.promise;
  } catch (err: any) {
    const name = String(err?.name || "");
    const msg = String(err?.message || "").toLowerCase();
    if (name === "PasswordException" || msg.includes("password")) {
      throw new Error(
        "This PDF requires a secret user open password to decrypt its encrypted content and cannot be unlocked without that password."
      );
    }
    throw new Error("Could not read or decrypt this PDF file. Please make sure it is a valid PDF.");
  }

  const numPages = pdf.numPages;
  const outputDoc = await PDFDocument.create();

  for (let i = 1; i <= numPages; i++) {
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale: 2.0 });

    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.floor(viewport.width));
    canvas.height = Math.max(1, Math.floor(viewport.height));
    const ctx = canvas.getContext("2d");
    if (!ctx) continue;

    // Ensure transparent PDF pages don't turn black when encoded as JPEG
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    await page.render({
      canvasContext: ctx,
      viewport,
    }).promise;

    const dataUrl = canvas.toDataURL("image/jpeg", 0.95);
    const base64 = dataUrl.split(",")[1];
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let k = 0; k < binary.length; k++) {
      bytes[k] = binary.charCodeAt(k);
    }

    const embeddedJpg = await outputDoc.embedJpg(bytes);
    const pdfPage = outputDoc.addPage([viewport.width / 2, viewport.height / 2]);
    pdfPage.drawImage(embeddedJpg, {
      x: 0,
      y: 0,
      width: viewport.width / 2,
      height: viewport.height / 2,
    });
  }

  await pdf.destroy?.();

  const uint8Array = await outputDoc.save();
  const unlockedBlob = new Blob([uint8Array as unknown as BlobPart], {
    type: "application/pdf",
  });

  return {
    unlockedBlob,
    uint8Array,
    pageCount: numPages,
    unlockedType: "password",
  };
}

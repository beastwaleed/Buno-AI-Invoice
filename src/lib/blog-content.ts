import { marked } from "marked";

export function parseGallery(value: unknown): string[] {
  if (!value) return [];
  if (Array.isArray(value)) {
    return value.filter((v): v is string => typeof v === "string" && v.length > 0);
  }
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed)
        ? parsed.filter((v): v is string => typeof v === "string" && v.length > 0)
        : [];
    } catch {
      return [];
    }
  }
  return [];
}

export function galleryToken(url: string): string {
  return `[[gallery:${url}]]`;
}

export type BlogSegment =
  | { type: "text"; value: string }
  | { type: "image"; url: string };

const GALLERY_TOKEN_SOURCE = "\\[\\[gallery:([^\\]]+)\\]\\]";

export function splitBlogContent(content: string): BlogSegment[] {
  const segments: BlogSegment[] = [];
  const regex = new RegExp(GALLERY_TOKEN_SOURCE, "g");
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(content)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ type: "text", value: content.slice(lastIndex, match.index) });
    }
    const url = match[1].trim();
    if (url) segments.push({ type: "image", url });
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < content.length) {
    segments.push({ type: "text", value: content.slice(lastIndex) });
  }

  return segments;
}

export function getPlacedGalleryUrls(content: string): string[] {
  const regex = new RegExp(GALLERY_TOKEN_SOURCE, "g");
  const urls: string[] = [];
  let match: RegExpExecArray | null;
  while ((match = regex.exec(content)) !== null) {
    const url = match[1].trim();
    if (url) urls.push(url);
  }
  return urls;
}

export function getUnplacedGallery(gallery: string[], content: string): string[] {
  const placed = new Set(getPlacedGalleryUrls(content));
  return gallery.filter((url) => !placed.has(url));
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const MARKER_PREFIX = "BUNOGALLERYIMG";
const MARKER_SUFFIX = "ENDMARKER";

/**
 * Render blog content: Markdown to HTML, gallery tokens as inline images,
 * and any gallery image without a token in a grid at the end.
 */
export function renderBlogHtml(
  content: string,
  gallery?: string | string[] | null,
  imageAlt?: string | null,
  title?: string | null
): string {
  const alt = imageAlt || title || "Blog image";
  const galleryList = parseGallery(gallery);
  const placedUrls: string[] = [];

  // Escape raw HTML so user text cannot inject tags. Keep ">" for blockquotes.
  const safeSource = (content || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;");

  const source = safeSource.replace(
    new RegExp(GALLERY_TOKEN_SOURCE, "g"),
    (_match, raw: string) => {
      const url = String(raw).trim();
      if (!url) return "";
      const index = placedUrls.length;
      placedUrls.push(url);
      return `\n\n${MARKER_PREFIX}${index}${MARKER_SUFFIX}\n\n`;
    }
  );

  const figure = (url: string) =>
    `<figure class="blog-figure"><img src="${escapeHtml(url)}" alt="${escapeHtml(
      alt
    )}" loading="lazy" /></figure>`;

  let html = marked.parse(source, {
    gfm: true,
    breaks: true,
    async: false,
  }) as string;

  const markerRegex = new RegExp(
    `(?:<p>\\s*)?${MARKER_PREFIX}(\\d+)${MARKER_SUFFIX}(?:\\s*</p>)?`,
    "g"
  );
  html = html.replace(markerRegex, (_match, idx: string) => {
    const url = placedUrls[Number(idx)];
    return url ? figure(url) : "";
  });

  const unplaced = galleryList.filter((url) => !placedUrls.includes(url));
  if (unplaced.length > 0) {
    const grid = unplaced
      .map(
        (url) =>
          `<img src="${escapeHtml(url)}" alt="${escapeHtml(alt)}" loading="lazy" />`
      )
      .join("");
    html += `<div class="blog-gallery">${grid}</div>`;
  }

  return html;
}

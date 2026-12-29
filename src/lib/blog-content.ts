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

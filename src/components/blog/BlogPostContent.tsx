import {
  getUnplacedGallery,
  parseGallery,
  splitBlogContent,
} from "@/lib/blog-content";

interface BlogPostContentProps {
  content: string;
  gallery?: string | string[] | null;
  imageAlt?: string | null;
  title?: string;
}

export function BlogPostContent({
  content,
  gallery,
  imageAlt,
  title,
}: BlogPostContentProps) {
  const galleryList = parseGallery(gallery);
  const segments = splitBlogContent(content || "");
  const unplaced = getUnplacedGallery(galleryList, content || "");
  const alt = imageAlt || title || "Blog image";

  return (
    <div className="space-y-4">
      {segments.map((segment, index) =>
        segment.type === "text" ? (
          segment.value.trim() ? (
            <div
              key={index}
              className="whitespace-pre-wrap text-[#202124] leading-relaxed"
            >
              {segment.value}
            </div>
          ) : null
        ) : (
          <figure key={index} className="my-6">
            <img
              src={segment.url}
              alt={alt}
              className="w-full rounded-xl border border-[#E8E8E5]"
            />
          </figure>
        )
      )}

      {unplaced.length > 0 && (
        <div className="grid grid-cols-2 gap-3 pt-4">
          {unplaced.map((url) => (
            <img
              key={url}
              src={url}
              alt={alt}
              className="w-full h-40 object-cover rounded-xl border border-[#E8E8E5]"
            />
          ))}
        </div>
      )}
    </div>
  );
}

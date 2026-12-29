import Link from "next/link";
import { BlogPostContent } from "./BlogPostContent";

interface BlogPostViewProps {
  title: string;
  excerpt?: string | null;
  publishedAt?: string | Date | null;
  featuredImage?: string | null;
  imageAlt?: string | null;
  content: string;
  gallery?: string | string[] | null;
}

function formatDate(value?: string | Date | null): string | null {
  if (!value) return null;
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function BlogPostView({
  title,
  excerpt,
  publishedAt,
  featuredImage,
  imageAlt,
  content,
  gallery,
}: BlogPostViewProps) {
  const date = formatDate(publishedAt);

  return (
    <article className="mx-auto w-full max-w-2xl px-5 sm:px-6 py-10 sm:py-16">
      <Link
        href="/blog"
        className="inline-flex items-center gap-1.5 text-sm text-[#70757A] hover:text-[#202124] transition-colors"
      >
        <span aria-hidden="true">←</span>
        <span>All posts</span>
      </Link>

      <header className="mt-6">
        {date && (
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#9AA0A6]">
            {date}
          </p>
        )}
        <h1 className="mt-2 font-serif text-3xl sm:text-[2.5rem] font-bold leading-[1.15] tracking-tight text-[#202124]">
          {title}
        </h1>
        {excerpt && (
          <p className="mt-4 text-base sm:text-lg leading-relaxed text-[#5F6368]">
            {excerpt}
          </p>
        )}
      </header>

      {featuredImage && (
        <img
          src={featuredImage}
          alt={imageAlt || title}
          className="mt-8 w-full rounded-2xl border border-[#E8E8E5] object-cover"
        />
      )}

      <div className="mt-10">
        <BlogPostContent
          content={content}
          gallery={gallery}
          imageAlt={imageAlt}
          title={title}
        />
      </div>
    </article>
  );
}

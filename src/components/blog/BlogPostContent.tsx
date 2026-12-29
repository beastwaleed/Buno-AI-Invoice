import { renderBlogHtml } from "@/lib/blog-content";

interface BlogPostContentProps {
  content: string;
  gallery?: string | string[] | null;
  imageAlt?: string | null;
  title?: string | null;
}

export function BlogPostContent({
  content,
  gallery,
  imageAlt,
  title,
}: BlogPostContentProps) {
  const html = renderBlogHtml(content, gallery, imageAlt, title);
  return (
    <div
      className="blog-prose"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

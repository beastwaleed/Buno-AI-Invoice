import { BlogPostContent } from "./BlogPostContent";

interface BlogPostViewProps {
  title: string;
  featuredImage?: string | null;
  imageAlt?: string | null;
  content: string;
  gallery?: string | string[] | null;
}

export function BlogPostView({
  title,
  featuredImage,
  imageAlt,
  content,
  gallery,
}: BlogPostViewProps) {
  return (
    <article className="max-w-3xl mx-auto p-6 space-y-4">
      <h1 className="text-3xl font-bold text-[#202124]">{title}</h1>
      {featuredImage && (
        <img
          src={featuredImage}
          alt={imageAlt || title}
          className="w-full rounded-xl"
        />
      )}
      <BlogPostContent
        content={content}
        gallery={gallery}
        imageAlt={imageAlt}
        title={title}
      />
    </article>
  );
}

import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { BlogPostView } from "@/components/blog/BlogPostView";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const post = await prisma.blogPost.findUnique({ where: { slug: params.slug } });
  if (!post) return {};
  const description = post.metaDescription || post.excerpt || "";
  return {
    title: post.seoTitle || post.title,
    description,
    alternates: { canonical: post.canonicalUrl || `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.seoTitle || post.title,
      description,
      url: `/blog/${post.slug}`,
      images: post.featuredImage ? [{ url: post.featuredImage }] : undefined,
    },
  };
}

export default async function BlogPostPage({ params }: { params: { slug: string } }) {
  const post = await prisma.blogPost.findUnique({ where: { slug: params.slug } });
  if (!post || post.status !== "published" || post.deletedAt) notFound();

  return (
    <BlogPostView
      title={post.title}
      excerpt={post.excerpt}
      publishedAt={post.publishedAt || post.createdAt}
      featuredImage={post.featuredImage}
      imageAlt={post.imageAlt}
      content={post.content}
      gallery={post.gallery}
    />
  );
}

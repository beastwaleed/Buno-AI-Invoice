import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const post = await prisma.blogPost.findUnique({ where: { slug: params.slug } });
  if (!post) return {};
  return {
    title: post.seoTitle || post.title,
    description: post.metaDescription || post.excerpt || "",
    alternates: { canonical: post.canonicalUrl || undefined },
  };
}

export default async function BlogPostPage({ params }: { params: { slug: string } }) {
  const post = await prisma.blogPost.findUnique({ where: { slug: params.slug } });
  if (!post || post.status !== "published" || post.deletedAt) notFound();

  return (
    <article className="max-w-3xl mx-auto p-6 space-y-4">
      <h1 className="text-3xl font-bold">{post.title}</h1>
      {post.featuredImage && (
        <img src={post.featuredImage} alt={post.imageAlt || post.title} className="w-full rounded-xl" />
      )}
      <div className="whitespace-pre-wrap text-[#202124]">{post.content}</div>
    </article>
  );
}

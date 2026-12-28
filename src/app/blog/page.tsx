import { prisma } from "@/lib/prisma";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Blog | Buno",
  description: "Articles and updates from Buno.",
};

export default async function BlogIndexPage() {
  const posts = await prisma.blogPost.findMany({
    where: { status: "published", deletedAt: null },
    orderBy: { publishedAt: "desc" },
  });

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-4">
      <h1 className="text-3xl font-bold">Blog</h1>
      {posts.map((p) => (
        <article key={p.id} className="border-b border-[#E8E8E5] pb-4">
          <Link href={`/blog/${p.slug}`} className="text-xl font-semibold text-[#4468E8]">
            {p.title}
          </Link>
          <p className="text-sm text-[#70757A] mt-1">{p.excerpt}</p>
        </article>
      ))}
      {posts.length === 0 && <p className="text-[#70757A]">No posts yet.</p>}
    </div>
  );
}

import { prisma } from "@/lib/prisma";
import Link from "next/link";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Blog | Buno",
  description:
    "Practical guides on invoicing, PDF tools and running a small business, from the Buno team.",
  alternates: { canonical: "/blog" },
};

function formatDate(value?: Date | null): string | null {
  if (!value) return null;
  return value.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export default async function BlogIndexPage() {
  const posts = await prisma.blogPost.findMany({
    where: { status: "published", deletedAt: null },
    orderBy: { publishedAt: "desc" },
  });

  return (
    <div className="mx-auto w-full max-w-5xl px-5 sm:px-6 py-12 sm:py-16">
      <header className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#4468E8]">
          Blog
        </p>
        <h1 className="mt-3 font-serif text-4xl sm:text-5xl font-bold tracking-tight text-[#202124]">
          Guides from Buno
        </h1>
        <p className="mt-4 text-base sm:text-lg leading-relaxed text-[#5F6368]">
          Simple guides on invoicing, PDF tools and running a small business.
        </p>
      </header>

      {posts.length > 0 ? (
        <div className="mt-10 sm:mt-12 space-y-4">
          {posts.map((p) => {
            const date = formatDate(p.publishedAt || p.createdAt);
            return (
              <article key={p.id}>
                <Link
                  href={`/blog/${p.slug}`}
                  className="group flex flex-col sm:flex-row gap-5 rounded-2xl border border-[#E8E8E5] bg-white p-5 sm:p-6 transition-all hover:border-[#D8D8D3] hover:shadow-sm"
                >
                  <div className="order-2 sm:order-1 flex-1 min-w-0">
                    {date && (
                      <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#9AA0A6]">
                        {date}
                      </p>
                    )}
                    <h2 className="mt-1.5 font-serif text-xl sm:text-2xl font-bold leading-snug text-[#202124] transition-colors group-hover:text-[#4468E8]">
                      {p.title}
                    </h2>
                    {p.excerpt && (
                      <p className="mt-2 text-sm leading-relaxed text-[#5F6368] line-clamp-2">
                        {p.excerpt}
                      </p>
                    )}
                    <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-[#4468E8]">
                      Read post
                      <span
                        aria-hidden="true"
                        className="transition-transform group-hover:translate-x-0.5"
                      >
                        →
                      </span>
                    </span>
                  </div>
                  {p.featuredImage && (
                    <img
                      src={p.featuredImage}
                      alt={p.imageAlt || p.title}
                      loading="lazy"
                      className="order-1 sm:order-2 w-full sm:w-48 h-44 sm:h-32 shrink-0 rounded-xl border border-[#E8E8E5] object-cover"
                    />
                  )}
                </Link>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="mt-10 rounded-2xl border border-dashed border-[#D8D8D3] bg-white/60 px-6 py-16 text-center">
          <p className="font-serif text-lg font-semibold text-[#202124]">
            No posts yet
          </p>
          <p className="mt-1 text-sm text-[#70757A]">
            New guides will appear here soon.
          </p>
        </div>
      )}
    </div>
  );
}

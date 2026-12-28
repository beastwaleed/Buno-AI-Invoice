import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const q = req.nextUrl.searchParams.get("q") || "";
  const status = req.nextUrl.searchParams.get("status") || undefined;

  const posts = await prisma.blogPost.findMany({
    where: {
      deletedAt: null,
      ...(status ? { status } : {}),
      ...(q
        ? {
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { slug: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: { updatedAt: "desc" },
    take: 100,
  });

  return NextResponse.json({ posts });
}

export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const post = await prisma.blogPost.create({
    data: {
      title: body.title || "Untitled",
      slug: body.slug || `post-${Date.now()}`,
      excerpt: body.excerpt || null,
      content: body.content || "",
      featuredImage: body.featuredImage || null,
      gallery: body.gallery ? JSON.stringify(body.gallery) : null,
      imageAlt: body.imageAlt || null,
      categories: body.categories || null,
      tags: body.tags || null,
      seoTitle: body.seoTitle || null,
      metaDescription: body.metaDescription || null,
      canonicalUrl: body.canonicalUrl || null,
      authorId: admin.id,
      status: body.status || "draft",
      publishedAt: body.status === "published" ? new Date() : null,
      scheduledAt: body.scheduledAt ? new Date(body.scheduledAt) : null,
    },
  });

  return NextResponse.json({ post });
}

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const post = await prisma.blogPost.findUnique({ where: { id: params.id } });
  if (!post) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ post });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const data: any = {};
  if (body.title !== undefined) data.title = body.title;
  if (body.slug !== undefined) data.slug = body.slug;
  if (body.excerpt !== undefined) data.excerpt = body.excerpt;
  if (body.content !== undefined) data.content = body.content;
  if (body.featuredImage !== undefined) data.featuredImage = body.featuredImage;
  if (body.gallery !== undefined)
    data.gallery = body.gallery ? JSON.stringify(body.gallery) : null;
  if (body.imageAlt !== undefined) data.imageAlt = body.imageAlt;
  if (body.categories !== undefined) data.categories = body.categories;
  if (body.tags !== undefined) data.tags = body.tags;
  if (body.seoTitle !== undefined) data.seoTitle = body.seoTitle;
  if (body.metaDescription !== undefined) data.metaDescription = body.metaDescription;
  if (body.canonicalUrl !== undefined) data.canonicalUrl = body.canonicalUrl;
  if (body.status !== undefined) {
    data.status = body.status;
    if (body.status === "published") data.publishedAt = new Date();
  }
  if (body.scheduledAt !== undefined)
    data.scheduledAt = body.scheduledAt ? new Date(body.scheduledAt) : null;

  const post = await prisma.blogPost.update({ where: { id: params.id }, data });
  return NextResponse.json({ post });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await prisma.blogPost.update({
    where: { id: params.id },
    data: { deletedAt: new Date(), status: "draft" },
  });
  return NextResponse.json({ success: true });
}

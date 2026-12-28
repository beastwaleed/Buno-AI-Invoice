import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { redirect } from "next/navigation";
import { BlogEditor } from "@/components/admin/BlogEditor";

export const dynamic = "force-dynamic";

export default async function EditBlogPostPage({
  params,
}: {
  params: { id: string };
}) {
  const admin = await requireAdmin();
  if (!admin) redirect("/auth/login");

  const post = await prisma.blogPost.findUnique({ where: { id: params.id } });
  if (!post) redirect("/admin/blog");

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#202124] mb-4">Edit post</h1>
      <BlogEditor initial={post} id={post.id} />
    </div>
  );
}

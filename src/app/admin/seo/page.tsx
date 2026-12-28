import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function AdminSeoPage() {
  const admin = await requireAdmin();
  if (!admin) redirect("/auth/login");

  const posts = await prisma.blogPost.findMany({
    where: { deletedAt: null },
    select: { id: true, title: true, slug: true, seoTitle: true, metaDescription: true, canonicalUrl: true },
    take: 50,
  });

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-[#202124]">SEO</h1>
      <p className="text-sm text-[#70757A]">
        Edit SEO fields in the blog editor. Google Search Console metrics are imported separately.
      </p>
      <div className="bg-white rounded-2xl border border-[#E8E8E5] overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#E8E8E5] text-[#70757A]">
              <th className="p-3 text-left">Title</th>
              <th className="p-3 text-left">SEO title</th>
              <th className="p-3 text-left">Meta description</th>
              <th className="p-3 text-left">Canonical</th>
            </tr>
          </thead>
          <tbody>
            {posts.map((p) => (
              <tr key={p.id} className="border-b border-[#F0F0EE]">
                <td className="p-3">{p.title}</td>
                <td className="p-3">{p.seoTitle || "-"}</td>
                <td className="p-3">{p.metaDescription || "-"}</td>
                <td className="p-3">{p.canonicalUrl || "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

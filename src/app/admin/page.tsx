import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const admin = await requireAdmin();
  if (!admin) redirect("/auth/login");

  const [users, invoices, toolUsage, blogPosts, media] = await Promise.all([
    prisma.user.count(),
    prisma.invoice.count(),
    prisma.toolUsage.count(),
    prisma.blogPost.count(),
    prisma.mediaAsset.count(),
  ]);

  const recentUsers = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    take: 5,
    select: { id: true, name: true, email: true, createdAt: true, role: true },
  });

  const cards = [
    { label: "Users", value: users },
    { label: "Invoices", value: invoices },
    { label: "PDF tool runs", value: toolUsage },
    { label: "Blog posts", value: blogPosts },
    { label: "Media files", value: media },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#202124]">Overview</h1>
        <p className="text-sm text-[#70757A]">
          Key numbers for Buno.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className="bg-white rounded-2xl border border-[#E8E8E5] p-5"
          >
            <div className="text-xs text-[#70757A] uppercase tracking-wider">
              {card.label}
            </div>
            <div className="text-2xl font-bold text-[#202124] mt-1">
              {card.value}
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-[#E8E8E5] p-5">
        <h2 className="font-semibold text-[#202124] mb-3">Recent users</h2>
        <div className="divide-y divide-[#F0F0EE]">
          {recentUsers.map((u) => (
            <div key={u.id} className="py-2 flex items-center justify-between text-sm">
              <div>
                <div className="font-medium text-[#202124]">{u.name}</div>
                <div className="text-xs text-[#70757A]">{u.email}</div>
              </div>
              <div className="text-xs text-[#70757A]">
                {u.role} • {new Date(u.createdAt).toLocaleDateString()}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

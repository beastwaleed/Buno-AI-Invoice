import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function AdminToolsPage() {
  const admin = await requireAdmin();
  if (!admin) redirect("/auth/login");

  const usage = await prisma.toolUsage.groupBy({
    by: ["tool", "status"],
    _count: { _all: true },
  });

  const tools = ["merge-pdf", "pdf-password-remover", "pdf-editor", "image-to-pdf"];
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[#202124]">PDF Tools</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {tools.map((tool) => {
          const started = usage
            .filter((u) => u.tool === tool && u.status === "started")
            .reduce((a, b) => a + b._count._all, 0);
          const completed = usage
            .filter((u) => u.tool === tool && u.status === "completed")
            .reduce((a, b) => a + b._count._all, 0);
          const failed = usage
            .filter((u) => u.tool === tool && u.status === "failed")
            .reduce((a, b) => a + b._count._all, 0);
          return (
            <div key={tool} className="bg-white rounded-2xl border border-[#E8E8E5] p-5">
              <div className="font-semibold text-[#202124]">{tool}</div>
              <div className="mt-2 text-sm text-[#70757A]">
                Started: {started}
              </div>
              <div className="text-sm text-emerald-600">Completed: {completed}</div>
              <div className="text-sm text-red-600">Failed: {failed}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

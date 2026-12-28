import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function AdminAnalyticsPage() {
  const admin = await requireAdmin();
  if (!admin) redirect("/auth/login");

  const [pageviews, uniqueVisitors, toolUsage] = await Promise.all([
    prisma.analyticsEvent.count({ where: { type: "pageview" } }),
    prisma.analyticsEvent.groupBy({ by: ["visitorId"], _count: true }),
    prisma.toolUsage.groupBy({ by: ["tool", "status"], _count: { _all: true } }),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[#202124]">Analytics</h1>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-[#E8E8E5] p-5">
          <div className="text-xs text-[#70757A]">Page views</div>
          <div className="text-2xl font-bold">{pageviews}</div>
        </div>
        <div className="bg-white rounded-2xl border border-[#E8E8E5] p-5">
          <div className="text-xs text-[#70757A]">Unique visitors</div>
          <div className="text-2xl font-bold">{uniqueVisitors.length}</div>
        </div>
        <div className="bg-white rounded-2xl border border-[#E8E8E5] p-5">
          <div className="text-xs text-[#70757A]">Tool events</div>
          <div className="text-2xl font-bold">
            {toolUsage.reduce((a, b) => a + b._count._all, 0)}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#E8E8E5] p-5">
        <h2 className="font-semibold mb-3">PDF tool usage</h2>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#E8E8E5] text-[#70757A]">
              <th className="p-2 text-left">Tool</th>
              <th className="p-2 text-left">Status</th>
              <th className="p-2 text-left">Count</th>
            </tr>
          </thead>
          <tbody>
            {toolUsage.map((row, i) => (
              <tr key={i} className="border-b border-[#F0F0EE]">
                <td className="p-2">{row.tool}</td>
                <td className="p-2">{row.status}</td>
                <td className="p-2">{row._count._all}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

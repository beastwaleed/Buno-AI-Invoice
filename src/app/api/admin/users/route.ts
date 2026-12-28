import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const q = req.nextUrl.searchParams.get("q") || "";
  const users = await prisma.user.findMany({
    where: q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { email: { contains: q, mode: "insensitive" } },
          ],
        }
      : undefined,
    orderBy: { createdAt: "desc" },
    take: 100,
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      disabled: true,
      createdAt: true,
      lastActiveAt: true,
      _count: { select: { invoices: true } },
    },
  });

  return NextResponse.json({ users });
}

export async function PATCH(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { userId, disabled, role } = body;
  if (!userId) return NextResponse.json({ error: "userId required" }, { status: 400 });

  const data: any = {};
  if (typeof disabled === "boolean") data.disabled = disabled;
  if (role === "admin" || role === "user") data.role = role;

  const updated = await prisma.user.update({ where: { id: userId }, data });
  await prisma.adminActivityLog.create({
    data: {
      adminId: admin.id,
      action: "update_user",
      targetType: "user",
      targetId: userId,
      details: JSON.stringify(data),
    },
  });

  return NextResponse.json({ user: updated });
}

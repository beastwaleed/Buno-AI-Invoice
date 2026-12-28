import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { tool, status, visitorId, metadata } = body;
    if (!tool || !status) {
      return NextResponse.json({ error: "tool and status required" }, { status: 400 });
    }
    const user = await getCurrentUser();
    await prisma.toolUsage.create({
      data: {
        tool,
        status,
        visitorId: visitorId || null,
        userId: user?.id || null,
        metadata: metadata ? JSON.stringify(metadata) : null,
      },
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Tool analytics error:", error);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { visitorId, type, path, referrer } = body;
    if (!visitorId || typeof visitorId !== "string") {
      return NextResponse.json({ error: "visitorId required" }, { status: 400 });
    }

    const user = await getCurrentUser();
    const userAgent = req.headers.get("user-agent") || undefined;
    const country =
      req.headers.get("x-vercel-ip-country") ||
      req.headers.get("cf-ipcountry") ||
      undefined;

    await prisma.analyticsEvent.create({
      data: {
        visitorId,
        userId: user?.id,
        type: type || "pageview",
        path: path || null,
        referrer: referrer || null,
        userAgent,
        country: country || null,
        device: userAgent?.toLowerCase().includes("mobile") ? "mobile" : "desktop",
      },
    });

    if (user) {
      await prisma.user.update({
        where: { id: user.id },
        data: { lastActiveAt: new Date() },
      }).catch(() => {});
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Analytics error:", error);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

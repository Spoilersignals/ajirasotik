import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (session.role !== "ADMIN" && session.role !== "MANAGER") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status") || "all";

    const where: Record<string, unknown> = {};
    if (status === "pending") {
      where.isApproved = false;
    } else if (status === "approved") {
      where.isApproved = true;
    }

    const employers = await db.employer.findMany({
      where,
      select: {
        id: true,
        companyName: true,
        email: true,
        phone: true,
        description: true,
        logo: true,
        website: true,
        ward: true,
        location: true,
        isVerified: true,
        isApproved: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: { jobs: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ employers });
  } catch (error) {
    console.error("Admin employers list error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

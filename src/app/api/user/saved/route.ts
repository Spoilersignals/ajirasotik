import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const saved = await db.savedOpportunity.findMany({
      where: { userId: session.id },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ saved });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { opportunityId, opportunityType } = await req.json();
    if (!opportunityId || !opportunityType) {
      return NextResponse.json({ error: "opportunityId and opportunityType required" }, { status: 400 });
    }

    const existing = await db.savedOpportunity.findFirst({
      where: { userId: session.id, opportunityId },
    });

    if (existing) {
      await db.savedOpportunity.delete({ where: { id: existing.id } });
      return NextResponse.json({ saved: false });
    }

    await db.savedOpportunity.create({
      data: { userId: session.id, opportunityId, opportunityType },
    });
    return NextResponse.json({ saved: true }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

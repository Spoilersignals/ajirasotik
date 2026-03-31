import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  try {
    const ideas = await db.startupIdea.findMany({
      include: { user: { select: { fullName: true, ward: true } } },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ ideas });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { title, description, category, fundingNeeded } = await req.json();
    if (!title || !description || !category) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const idea = await db.startupIdea.create({
      data: {
        userId: session.id,
        title,
        description,
        category,
        fundingNeeded: fundingNeeded || null,
      },
    });

    await db.user.update({
      where: { id: session.id },
      data: { points: { increment: 10 } },
    });

    return NextResponse.json({ message: "Startup idea submitted", idea }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

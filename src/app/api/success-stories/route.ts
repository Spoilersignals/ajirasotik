import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const stories = await db.successStory.findMany({
      where: { isPublished: true },
      include: { user: { select: { fullName: true, ward: true, profilePhoto: true } } },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ stories });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

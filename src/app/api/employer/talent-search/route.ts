import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || session.role !== "EMPLOYER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const ward = searchParams.get("ward");
    const skills = searchParams.get("skills");
    const educationLevel = searchParams.get("educationLevel");
    const search = searchParams.get("search");

    const where: any = {};
    if (ward) where.ward = ward;
    if (educationLevel) where.educationLevel = educationLevel;
    if (skills) where.skills = { contains: skills };
    if (search) {
      where.OR = [
        { fullName: { contains: search } },
        { skills: { contains: search } },
        { courseStudied: { contains: search } },
        { careerInterests: { contains: search } },
      ];
    }

    const candidates = await db.user.findMany({
      where,
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        ward: true,
        location: true,
        educationLevel: true,
        courseStudied: true,
        skills: true,
        careerInterests: true,
        isVerified: true,
        badges: { select: { name: true, type: true } },
      },
      orderBy: { points: "desc" },
      take: 50,
    });

    return NextResponse.json({ candidates });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

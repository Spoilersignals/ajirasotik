import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await db.user.findUnique({
      where: { id: params.id },
      select: {
        id: true,
        fullName: true,
        ward: true,
        location: true,
        profession: true,
        educationLevel: true,
        courseStudied: true,
        skills: true,
        bio: true,
        workExperience: true,
        profilePhoto: true,
        isVerified: true,
        points: true,
        createdAt: true,
        qualifications: {
          select: { id: true, title: true, institution: true, year: true, status: true },
          where: { status: "VERIFIED" },
        },
        badges: { select: { id: true, name: true, type: true } },
      },
    });

    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });
    return NextResponse.json({ profile: user });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

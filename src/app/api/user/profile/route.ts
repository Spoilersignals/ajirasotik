import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await db.user.findUnique({
      where: { id: session.id },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        gender: true,
        age: true,
        ward: true,
        location: true,
        educationLevel: true,
        courseStudied: true,
        skills: true,
        careerInterests: true,
        workExperience: true,
        bio: true,
        profilePhoto: true,
        cvUrl: true,
        points: true,
        isVerified: true,
        emailVerified: true,
        newsletterSubscribed: true,
        isAmbassador: true,
        role: true,
        createdAt: true,
        badges: true,
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ user });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

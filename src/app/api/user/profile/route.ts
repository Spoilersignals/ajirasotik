import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { isEnglishText } from "@/lib/utils";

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
        profession: true,
        educationLevel: true,
        courseStudied: true,
        skills: true,
        bio: true,
        workExperience: true,
        profilePhoto: true,
        cvUrl: true,
        isVerified: true,
        points: true,
        role: true,
        createdAt: true,
        qualifications: {
          orderBy: { createdAt: "desc" },
        },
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

export async function PATCH(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const allowedFields = [
      "fullName", "phone", "gender", "age", "ward", "location",
      "profession", "educationLevel", "courseStudied", "skills",
      "bio", "workExperience", "profilePhoto", "cvUrl",
    ];

    if (body.skills !== undefined && !isEnglishText(body.skills)) {
      return NextResponse.json({ error: "Skills must be written in English" }, { status: 400 });
    }

    const data: Record<string, any> = {};
    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        data[field] = body[field];
      }
    }

    const user = await db.user.update({
      where: { id: session.id },
      data,
    });

    return NextResponse.json({ user });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

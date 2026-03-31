import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { hashPassword, generateToken } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      fullName, email, phone, password, gender, age,
      ward, location, educationLevel, courseStudied,
      skills, careerInterests, workExperience, bio,
      newsletterSubscribed,
    } = body;

    if (!fullName || !email || !phone || !password || !gender || !age || !ward || !location) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const existing = await db.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "Email already registered" }, { status: 409 });
    }

    const hashedPassword = await hashPassword(password);

    const user = await db.user.create({
      data: {
        fullName,
        email,
        phone,
        password: hashedPassword,
        gender,
        age: parseInt(age),
        ward,
        location,
        educationLevel: educationLevel || "",
        courseStudied: courseStudied || "",
        skills: skills || "",
        careerInterests: careerInterests || "",
        workExperience: workExperience || null,
        bio: bio || null,
        newsletterSubscribed: newsletterSubscribed !== false,
        points: 10,
      },
    });

    const token = generateToken({ id: user.id, email: user.email, role: "YOUTH" });

    const response = NextResponse.json({
      message: "Registration successful",
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: "YOUTH",
      },
    }, { status: 201 });

    response.cookies.set("auth-token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error: any) {
    console.error("Registration error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

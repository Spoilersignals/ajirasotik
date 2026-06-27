import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { hashPassword } from "@/lib/auth";
import { sendVerificationCode } from "@/lib/email";
import { storeCode } from "@/lib/verification";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      fullName, email, phone, password, gender, age,
      ward, location, profession, educationLevel, courseStudied,
      skills, workExperience, bio,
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
        profession: profession || "",
        educationLevel: educationLevel || "",
        courseStudied: courseStudied || "",
        skills: skills || "",
        workExperience: workExperience || null,
        bio: bio || null,
      },
    });

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    storeCode(email, code);
    await sendVerificationCode(email, code);

    return NextResponse.json({
      message: "Registration successful. Please verify your email.",
      requiresVerification: true,
      user: { id: user.id, fullName: user.fullName, email: user.email, role: "YOUTH" },
    }, { status: 201 });
  } catch (error: any) {
    console.error("Registration error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

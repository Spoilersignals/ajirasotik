import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { hashPassword, generateToken } from "@/lib/auth";
import { sendVerificationCode } from "@/lib/email";
import { storeCode } from "@/lib/verification";
import { isEnglishText } from "@/lib/utils";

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
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return NextResponse.json({ error: "Invalid email address" }, { status: 400 });
    }
    if (!/^\d{10}$/.test(phone)) {
      return NextResponse.json({ error: "Phone number must be exactly 10 digits" }, { status: 400 });
    }
    if (skills && !isEnglishText(skills)) {
      return NextResponse.json({ error: "Skills must be written in English" }, { status: 400 });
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
        points: 10,
      },
    });

    // Send a welcome/verification email in the background (non-blocking)
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    storeCode(email, code);
    sendVerificationCode(email, code).catch(() => {});

    // Auto-login: generate token and set cookie so user goes straight to dashboard
    const token = generateToken({ id: user.id, email: user.email, role: user.role });
    const response = NextResponse.json({
      message: "Registration successful",
      user: { id: user.id, fullName: user.fullName, email: user.email, role: "YOUTH" },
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

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { generateToken } from "@/lib/auth";
import { sendVerificationCode } from "@/lib/email";
import { storeCode, getCode, deleteCode } from "@/lib/verification";

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();
    if (!email) return NextResponse.json({ error: "Email required" }, { status: 400 });

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    storeCode(email, code);

    const sent = await sendVerificationCode(email, code);
    if (!sent) return NextResponse.json({ error: "Failed to send verification code" }, { status: 500 });

    return NextResponse.json({ message: "Verification code sent" });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const { email, code } = await req.json();
    if (!email || !code) return NextResponse.json({ error: "Email and code required" }, { status: 400 });

    const stored = getCode(email);
    if (!stored || stored.code !== code) return NextResponse.json({ error: "Invalid verification code" }, { status: 400 });
    if (Date.now() > stored.expires) {
      deleteCode(email);
      return NextResponse.json({ error: "Code expired. Request a new one" }, { status: 400 });
    }

    deleteCode(email);

    const user = await db.user.update({
      where: { email },
      data: { emailVerified: true },
    });

    const token = generateToken({ id: user.id, email: user.email, role: "YOUTH" });

    const response = NextResponse.json({
      message: "Email verified successfully",
      user: { id: user.id, fullName: user.fullName, email: user.email, role: "YOUTH" },
    });

    response.cookies.set("auth-token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

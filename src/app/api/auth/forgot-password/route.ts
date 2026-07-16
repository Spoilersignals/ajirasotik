import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { storeCode } from "@/lib/verification";
import { sendPasswordResetEmail } from "@/lib/email";

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();
    if (!email) return NextResponse.json({ error: "Email is required" }, { status: 400 });

    const user = await db.user.findUnique({ where: { email } });
    // Always return success to avoid email enumeration
    if (!user) return NextResponse.json({ message: "If that email exists, a reset link has been sent." });

    const token = Math.random().toString(36).slice(2) + Date.now().toString(36);
    storeCode(`reset:${email}`, token, 60 * 60 * 1000); // 1-hour TTL

    await sendPasswordResetEmail(email, token).catch(() => {});

    return NextResponse.json({ message: "If that email exists, a reset link has been sent." });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

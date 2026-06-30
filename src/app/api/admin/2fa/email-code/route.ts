import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { sendVerificationCode } from "@/lib/email";
import { storeCode } from "@/lib/verification";

export async function POST() {
  try {
    const session = await getSession();
    if (!session || (session.role !== "ADMIN" && session.role !== "MANAGER")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    storeCode(session.id, code);

    const sent = await sendVerificationCode(session.email, code);
    if (!sent) {
      return NextResponse.json({ error: "Failed to send verification email" }, { status: 500 });
    }

    return NextResponse.json({ success: true, message: "Verification code sent to your email" });
  } catch (error) {
    console.error("Email code error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

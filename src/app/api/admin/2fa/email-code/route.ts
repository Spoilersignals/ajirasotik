import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { sendVerificationCode } from "@/lib/email";

// In-memory store for email verification codes with TTL
const emailCodes = new Map<string, { code: string; expiresAt: number }>();

// Clean up expired codes periodically
function cleanupExpiredCodes() {
  const now = Date.now();
  for (const [key, value] of emailCodes) {
    if (value.expiresAt < now) {
      emailCodes.delete(key);
    }
  }
}

export { emailCodes };

export async function POST() {
  try {
    const session = await getSession();
    if (!session || (session.role !== "ADMIN" && session.role !== "MANAGER")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    cleanupExpiredCodes();

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes

    emailCodes.set(session.id, { code, expiresAt });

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

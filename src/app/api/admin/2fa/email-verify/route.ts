import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { emailCodes } from "../email-code/route";

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session || (session.role !== "ADMIN" && session.role !== "MANAGER")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { code } = await request.json();
    if (!code || typeof code !== "string") {
      return NextResponse.json({ error: "Code is required" }, { status: 400 });
    }

    const stored = emailCodes.get(session.id);
    if (!stored) {
      return NextResponse.json({ valid: false, error: "No verification code found. Please request a new one." }, { status: 400 });
    }

    if (stored.expiresAt < Date.now()) {
      emailCodes.delete(session.id);
      return NextResponse.json({ valid: false, error: "Verification code has expired. Please request a new one." }, { status: 400 });
    }

    if (stored.code !== code) {
      return NextResponse.json({ valid: false, error: "Invalid verification code" }, { status: 400 });
    }

    // Code is valid — clean up and mark email as verified
    emailCodes.delete(session.id);

    await db.admin.update({
      where: { id: session.id },
      data: { emailVerified: true },
    });

    return NextResponse.json({ valid: true, message: "Email verified successfully" });
  } catch (error) {
    console.error("Email verify error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

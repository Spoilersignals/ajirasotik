import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { verifyTOTP } from "@/lib/totp";

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session || (session.role !== "ADMIN" && session.role !== "MANAGER")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { token } = await request.json();
    if (!token || typeof token !== "string") {
      return NextResponse.json({ error: "Token is required" }, { status: 400 });
    }

    const admin = await db.admin.findUnique({
      where: { id: session.id },
      select: { totpSecret: true },
    });

    if (!admin?.totpSecret) {
      return NextResponse.json({ error: "2FA not set up. Please run setup first." }, { status: 400 });
    }

    const isValid = verifyTOTP(admin.totpSecret, token);
    if (!isValid) {
      return NextResponse.json({ error: "Invalid verification code" }, { status: 400 });
    }

    await db.admin.update({
      where: { id: session.id },
      data: { totpEnabled: true },
    });

    return NextResponse.json({ success: true, message: "2FA enabled successfully" });
  } catch (error) {
    console.error("2FA verify error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

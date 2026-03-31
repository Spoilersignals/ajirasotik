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
      select: { totpSecret: true, totpEnabled: true },
    });

    if (!admin?.totpEnabled || !admin.totpSecret) {
      return NextResponse.json({ error: "2FA is not enabled" }, { status: 400 });
    }

    const valid = verifyTOTP(admin.totpSecret, token);

    return NextResponse.json({ valid });
  } catch (error) {
    console.error("2FA validate error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

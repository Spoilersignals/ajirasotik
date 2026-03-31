import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { generateSecret, generateTOTPUri } from "@/lib/totp";

export async function POST() {
  try {
    const session = await getSession();
    if (!session || (session.role !== "ADMIN" && session.role !== "MANAGER")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const secret = generateSecret();

    await db.admin.update({
      where: { id: session.id },
      data: { totpSecret: secret, totpEnabled: false },
    });

    const uri = generateTOTPUri(secret, session.email);

    return NextResponse.json({ secret, uri });
  } catch (error) {
    console.error("2FA setup error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

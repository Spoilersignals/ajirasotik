import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ loggedIn: false });
  }

  const exists =
    session.role === "ADMIN" || session.role === "MANAGER"
      ? await db.admin.findUnique({ where: { id: session.id }, select: { id: true } })
      : await db.user.findUnique({ where: { id: session.id }, select: { id: true } });

  if (!exists) {
    const response = NextResponse.json({ loggedIn: false });
    response.cookies.delete("auth-token");
    return response;
  }

  return NextResponse.json({ loggedIn: true, role: session.role });
}

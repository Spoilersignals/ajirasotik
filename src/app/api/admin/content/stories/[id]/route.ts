import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

async function adminOnly() {
  const s = await getSession();
  return s && (s.role === "ADMIN" || s.role === "MANAGER") ? s : null;
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    if (!await adminOnly()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    await db.successStory.delete({ where: { id: params.id } });
    return NextResponse.json({ message: "Deleted" });
  } catch { return NextResponse.json({ error: "Internal server error" }, { status: 500 }); }
}

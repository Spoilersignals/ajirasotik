import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const qualification = await db.qualification.findUnique({
      where: { id: params.id },
    });

    if (!qualification || qualification.userId !== session.id) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    await db.qualification.delete({ where: { id: params.id } });

    return NextResponse.json({ message: "Deleted" });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

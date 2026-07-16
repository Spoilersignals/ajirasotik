import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const qualifications = await db.qualification.findMany({
      where: { userId: session.id },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ qualifications });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { title, institution, year, fileData, fileType } = await req.json();

    if (!title || !institution) {
      return NextResponse.json({ error: "Title and institution are required" }, { status: 400 });
    }

    const qualification = await db.qualification.create({
      data: {
        userId: session.id,
        title,
        institution,
        year: year || null,
        fileUrl: fileData || null,
        fileType: fileType || null,
        status: "VERIFIED",
      },
    });

    await db.user.update({
      where: { id: session.id },
      data: { points: { increment: 10 } },
    });

    return NextResponse.json({ qualification }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

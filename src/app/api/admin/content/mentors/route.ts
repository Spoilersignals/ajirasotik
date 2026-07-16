import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

async function adminOnly() {
  const s = await getSession();
  return s && (s.role === "ADMIN" || s.role === "MANAGER") ? s : null;
}

export async function GET() {
  try {
    if (!await adminOnly()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const mentors = await db.mentor.findMany({ orderBy: { createdAt: "desc" } });
    return NextResponse.json({ mentors });
  } catch { return NextResponse.json({ error: "Internal server error" }, { status: 500 }); }
}

export async function POST(req: NextRequest) {
  try {
    if (!await adminOnly()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const body = await req.json();
    const mentor = await db.mentor.create({
      data: {
        fullName: body.fullName,
        email: body.email,
        phone: body.phone || null,
        profession: body.profession,
        expertise: body.expertise || "",
        bio: body.bio,
      },
    });
    return NextResponse.json({ mentor }, { status: 201 });
  } catch { return NextResponse.json({ error: "Internal server error" }, { status: 500 }); }
}

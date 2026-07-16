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
    const scholarships = await db.scholarship.findMany({ orderBy: { createdAt: "desc" } });
    return NextResponse.json({ scholarships });
  } catch { return NextResponse.json({ error: "Internal server error" }, { status: 500 }); }
}

export async function POST(req: NextRequest) {
  try {
    if (!await adminOnly()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const body = await req.json();
    const scholarship = await db.scholarship.create({
      data: {
        title: body.title,
        description: body.description,
        provider: body.provider,
        type: body.type || "General",
        amount: body.amount || null,
        eligibility: body.eligibility,
        applicationLink: body.applicationLink || null,
      },
    });
    return NextResponse.json({ scholarship }, { status: 201 });
  } catch { return NextResponse.json({ error: "Internal server error" }, { status: 500 }); }
}

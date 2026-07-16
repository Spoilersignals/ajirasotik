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
    const jobs = await db.casualJob.findMany({ orderBy: { createdAt: "desc" } });
    return NextResponse.json({ jobs });
  } catch { return NextResponse.json({ error: "Internal server error" }, { status: 500 }); }
}

export async function POST(req: NextRequest) {
  try {
    if (!await adminOnly()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const body = await req.json();
    const job = await db.casualJob.create({
      data: {
        title: body.title,
        description: body.description,
        category: body.category || "Other",
        location: body.location || "",
        ward: body.ward || "",
        pay: body.pay || "",
        workersNeeded: parseInt(body.workersNeeded) || 1,
        contactPhone: body.contactPhone || "",
        postedBy: "admin",
      },
    });
    return NextResponse.json({ job }, { status: 201 });
  } catch { return NextResponse.json({ error: "Internal server error" }, { status: 500 }); }
}

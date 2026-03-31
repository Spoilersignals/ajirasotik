import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const ward = searchParams.get("ward");
    const search = searchParams.get("search");

    const where: any = { isActive: true };
    if (category) where.category = category;
    if (ward) where.ward = ward;
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { description: { contains: search } },
      ];
    }

    const jobs = await db.casualJob.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ jobs });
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

    const body = await req.json();
    const job = await db.casualJob.create({
      data: {
        title: body.title,
        description: body.description,
        category: body.category,
        location: body.location,
        ward: body.ward,
        pay: body.pay,
        workersNeeded: parseInt(body.workersNeeded),
        contactPhone: body.contactPhone,
        postedBy: session.id,
      },
    });

    return NextResponse.json({ message: "Casual job posted", job }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

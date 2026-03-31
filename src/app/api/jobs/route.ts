import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type");
    const ward = searchParams.get("ward");
    const search = searchParams.get("search");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "12");

    const where: any = { isApproved: true, isActive: true };
    if (type && type !== "ALL") where.type = type;
    if (ward) where.ward = ward;
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { description: { contains: search } },
        { requiredSkills: { contains: search } },
      ];
    }

    const [jobs, total] = await Promise.all([
      db.job.findMany({
        where,
        include: { employer: { select: { companyName: true, location: true, logo: true } } },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.job.count({ where }),
    ]);

    return NextResponse.json({ jobs, total, page, totalPages: Math.ceil(total / limit) });
  } catch (error) {
    console.error("Jobs fetch error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || session.role !== "EMPLOYER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const job = await db.job.create({
      data: {
        title: body.title,
        description: body.description,
        type: body.type,
        requiredSkills: body.requiredSkills,
        educationRequirement: body.educationRequirement || "",
        location: body.location,
        ward: body.ward,
        salary: body.salary || null,
        applicationDeadline: body.applicationDeadline ? new Date(body.applicationDeadline) : null,
        employerId: session.id,
        isApproved: false,
      },
    });

    return NextResponse.json({ message: "Job posted. Awaiting admin approval.", job }, { status: 201 });
  } catch (error) {
    console.error("Job creation error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

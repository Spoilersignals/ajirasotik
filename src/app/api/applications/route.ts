import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || session.role !== "YOUTH") {
      return NextResponse.json({ error: "Unauthorized. Only youth accounts can apply." }, { status: 401 });
    }

    const { jobId, coverLetter } = await req.json();
    if (!jobId) {
      return NextResponse.json({ error: "Job ID is required" }, { status: 400 });
    }

    const existing = await db.application.findFirst({
      where: { userId: session.id, jobId },
    });
    if (existing) {
      return NextResponse.json({ error: "You have already applied for this job" }, { status: 409 });
    }

    const application = await db.application.create({
      data: {
        userId: session.id,
        jobId,
        coverLetter: coverLetter || null,
      },
    });

    // Award points for applying
    await db.user.update({
      where: { id: session.id },
      data: { points: { increment: 5 } },
    });

    return NextResponse.json({ message: "Application submitted successfully", application }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const applications = await db.application.findMany({
      where: { userId: session.id },
      include: {
        job: {
          include: { employer: { select: { companyName: true } } },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ applications });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

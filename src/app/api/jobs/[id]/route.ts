import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const job = await db.job.findUnique({
      where: { id: params.id },
      include: {
        employer: { select: { companyName: true, location: true, ward: true, logo: true, description: true } },
        applications: { select: { id: true } },
      },
    });

    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    return NextResponse.json({ ...job, applicationCount: job.applications.length });
  } catch (error) {
    console.error("Job fetch error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

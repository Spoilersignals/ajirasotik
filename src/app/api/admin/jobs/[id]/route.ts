import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (session.role !== "ADMIN" && session.role !== "MANAGER") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();

    const job = await db.job.findUnique({ where: { id: params.id } });
    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    if (session.role === "MANAGER") {
      const pendingAction = await db.pendingAction.create({
        data: {
          adminId: session.id,
          actionType: "JOB_APPROVE",
          targetType: "Job",
          targetId: params.id,
          payload: JSON.stringify(body),
          status: "PENDING",
        },
      });

      return NextResponse.json({
        message: "Action submitted for admin approval",
        pendingActionId: pendingAction.id,
      });
    }

    const updated = await db.job.update({
      where: { id: params.id },
      data: { isApproved: body.isApproved },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Admin update job error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

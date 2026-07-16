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

    const wasApproved = job.isApproved;
    const updated = await db.job.update({
      where: { id: params.id },
      data: { isApproved: body.isApproved },
      include: { employer: { select: { companyName: true } } },
    });

    // Ward-level notification when job gets newly approved
    if (!wasApproved && body.isApproved && updated.ward) {
      const wardUsers = await db.user.findMany({
        where: { ward: updated.ward },
        select: { id: true },
      });
      if (wardUsers.length > 0) {
        await db.notification.createMany({
          data: wardUsers.map((u) => ({
            userId: u.id,
            title: "New Job in Your Ward",
            message: `${updated.title} at ${(updated as any).employer?.companyName || "a company"} is now open in ${updated.ward}.`,
            type: "JOB_ALERT",
          })),
        });
      }
    }

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Admin update job error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

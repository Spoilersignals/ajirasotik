import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

async function executeAction(action: {
  actionType: string;
  targetType: string;
  targetId: string | null;
  payload: string;
}) {
  const payload = JSON.parse(action.payload);

  switch (action.actionType) {
    case "POST_CREATE": {
      if (action.targetId) {
        await db.post.update({
          where: { id: action.targetId },
          data: { isApproved: true, isPublished: true },
        });
      }
      break;
    }
    case "POST_EDIT": {
      if (action.targetId) {
        await db.post.update({
          where: { id: action.targetId },
          data: payload,
        });
      }
      break;
    }
    case "POST_DELETE": {
      if (action.targetId) {
        await db.post.delete({ where: { id: action.targetId } });
      }
      break;
    }
    case "JOB_APPROVE": {
      if (action.targetId) {
        await db.job.update({
          where: { id: action.targetId },
          data: { isApproved: payload.isApproved },
        });
      }
      break;
    }
    case "EMPLOYER_APPROVE": {
      if (action.targetId) {
        await db.employer.update({
          where: { id: action.targetId },
          data: { isApproved: payload.isApproved },
        });
      }
      break;
    }
    case "USER_EDIT": {
      if (action.targetId) {
        await db.user.update({
          where: { id: action.targetId },
          data: payload,
        });
      }
      break;
    }
    default:
      throw new Error(`Unknown action type: ${action.actionType}`);
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (session.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { status, reviewNote } = await req.json();

    if (status !== "APPROVED" && status !== "REJECTED") {
      return NextResponse.json(
        { error: "Status must be APPROVED or REJECTED" },
        { status: 400 }
      );
    }

    const action = await db.pendingAction.findUnique({
      where: { id: params.id },
    });

    if (!action) {
      return NextResponse.json({ error: "Pending action not found" }, { status: 404 });
    }

    if (action.status !== "PENDING") {
      return NextResponse.json(
        { error: "This action has already been reviewed" },
        { status: 400 }
      );
    }

    if (status === "APPROVED") {
      await executeAction(action);
    }

    const updated = await db.pendingAction.update({
      where: { id: params.id },
      data: {
        status,
        reviewedBy: session.id,
        reviewNote: reviewNote || null,
        reviewedAt: new Date(),
      },
    });

    return NextResponse.json({
      message: `Action ${status.toLowerCase()} successfully`,
      pendingAction: updated,
    });
  } catch (error) {
    console.error("Admin review pending action error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

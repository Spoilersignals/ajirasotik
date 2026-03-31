import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(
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

    const employer = await db.employer.findUnique({
      where: { id: params.id },
      include: {
        jobs: {
          select: {
            id: true,
            title: true,
            type: true,
            isApproved: true,
            isActive: true,
            createdAt: true,
          },
          orderBy: { createdAt: "desc" },
        },
        _count: {
          select: { jobs: true, talentSearches: true },
        },
      },
    });

    if (!employer) {
      return NextResponse.json({ error: "Employer not found" }, { status: 404 });
    }

    return NextResponse.json(employer);
  } catch (error) {
    console.error("Admin get employer error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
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
    if (session.role !== "ADMIN" && session.role !== "MANAGER") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();

    const employer = await db.employer.findUnique({ where: { id: params.id } });
    if (!employer) {
      return NextResponse.json({ error: "Employer not found" }, { status: 404 });
    }

    if (session.role === "MANAGER") {
      const pendingAction = await db.pendingAction.create({
        data: {
          adminId: session.id,
          actionType: "EMPLOYER_APPROVE",
          targetType: "Employer",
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

    const updated = await db.employer.update({
      where: { id: params.id },
      data: { isApproved: body.isApproved },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Admin update employer error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

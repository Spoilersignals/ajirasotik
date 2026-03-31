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

    const user = await db.user.findUnique({
      where: { id: params.id },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        gender: true,
        age: true,
        ward: true,
        location: true,
        educationLevel: true,
        courseStudied: true,
        skills: true,
        careerInterests: true,
        workExperience: true,
        profilePhoto: true,
        cvUrl: true,
        certificatesUrl: true,
        bio: true,
        points: true,
        isVerified: true,
        emailVerified: true,
        phoneVerified: true,
        isAmbassador: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json(user);
  } catch (error) {
    console.error("Admin get user error:", error);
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

    const user = await db.user.findUnique({ where: { id: params.id } });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (session.role === "MANAGER") {
      const pendingAction = await db.pendingAction.create({
        data: {
          adminId: session.id,
          actionType: "USER_EDIT",
          targetType: "User",
          targetId: params.id,
          payload: JSON.stringify(body),
          status: "PENDING",
        },
      });

      return NextResponse.json({
        message: "Update submitted for admin approval",
        pendingActionId: pendingAction.id,
      });
    }

    const updated = await db.user.update({
      where: { id: params.id },
      data: body,
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Admin update user error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

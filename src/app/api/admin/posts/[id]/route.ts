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

    const post = await db.post.findUnique({ where: { id: params.id } });
    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    if (session.role === "MANAGER") {
      const pendingAction = await db.pendingAction.create({
        data: {
          adminId: session.id,
          actionType: "POST_EDIT",
          targetType: "Post",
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

    const updated = await db.post.update({
      where: { id: params.id },
      data: body,
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Admin update post error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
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

    const post = await db.post.findUnique({ where: { id: params.id } });
    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    if (session.role === "MANAGER") {
      const pendingAction = await db.pendingAction.create({
        data: {
          adminId: session.id,
          actionType: "POST_DELETE",
          targetType: "Post",
          targetId: params.id,
          payload: JSON.stringify({ postId: params.id }),
          status: "PENDING",
        },
      });

      return NextResponse.json({
        message: "Delete request submitted for admin approval",
        pendingActionId: pendingAction.id,
      });
    }

    await db.post.delete({ where: { id: params.id } });

    return NextResponse.json({ message: "Post deleted successfully" });
  } catch (error) {
    console.error("Admin delete post error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

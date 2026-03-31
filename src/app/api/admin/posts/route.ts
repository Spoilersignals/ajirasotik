import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (session.role !== "ADMIN" && session.role !== "MANAGER") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const where = session.role === "MANAGER" ? { adminId: session.id } : {};

    const posts = await db.post.findMany({
      where,
      include: {
        admin: {
          select: {
            id: true,
            fullName: true,
            email: true,
            role: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ posts });
  } catch (error) {
    console.error("Admin posts list error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (session.role !== "ADMIN" && session.role !== "MANAGER") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { title, content, category, imageUrl } = await req.json();

    if (!title || !content) {
      return NextResponse.json({ error: "Title and content are required" }, { status: 400 });
    }

    if (session.role === "ADMIN") {
      const post = await db.post.create({
        data: {
          adminId: session.id,
          title,
          content,
          category: category || "ANNOUNCEMENT",
          imageUrl: imageUrl || null,
          isApproved: true,
          isPublished: true,
        },
      });

      return NextResponse.json(post, { status: 201 });
    }

    // MANAGER: create unapproved post and pending action
    const post = await db.post.create({
      data: {
        adminId: session.id,
        title,
        content,
        category: category || "ANNOUNCEMENT",
        imageUrl: imageUrl || null,
        isApproved: false,
        isPublished: false,
      },
    });

    await db.pendingAction.create({
      data: {
        adminId: session.id,
        actionType: "POST_CREATE",
        targetType: "Post",
        targetId: post.id,
        payload: JSON.stringify({ title, content, category }),
        status: "PENDING",
      },
    });

    return NextResponse.json({
      message: "Post created and submitted for admin approval",
      post,
    }, { status: 201 });
  } catch (error) {
    console.error("Admin create post error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

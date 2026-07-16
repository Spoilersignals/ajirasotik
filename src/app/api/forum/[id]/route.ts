import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const post = await db.forumPost.findUnique({
      where: { id: params.id },
      include: {
        user: { select: { id: true, fullName: true, ward: true, profilePhoto: true } },
        comments: {
          include: { user: { select: { id: true, fullName: true, profilePhoto: true } } },
          orderBy: { createdAt: "asc" },
        },
      },
    });
    if (!post) return NextResponse.json({ error: "Post not found" }, { status: 404 });
    return NextResponse.json({ post });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { content } = await req.json();
    if (!content?.trim()) return NextResponse.json({ error: "Comment cannot be empty" }, { status: 400 });

    const comment = await db.forumComment.create({
      data: { postId: params.id, userId: session.id, content: content.trim() },
      include: { user: { select: { id: true, fullName: true, profilePhoto: true } } },
    });

    return NextResponse.json({ comment }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

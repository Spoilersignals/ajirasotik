import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = 20;

    const where: any = {};
    if (category) where.category = category;

    const [posts, total] = await Promise.all([
      db.forumPost.findMany({
        where,
        include: {
          user: { select: { fullName: true, ward: true } },
          comments: { select: { id: true } },
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.forumPost.count({ where }),
    ]);

    return NextResponse.json({
      posts: posts.map((p) => ({ ...p, commentCount: p.comments.length })),
      total,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { title, content, category } = await req.json();
    if (!title || !content || !category) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const post = await db.forumPost.create({
      data: { userId: session.id, title, content, category },
    });

    await db.user.update({
      where: { id: session.id },
      data: { points: { increment: 3 } },
    });

    return NextResponse.json({ message: "Post created", post }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

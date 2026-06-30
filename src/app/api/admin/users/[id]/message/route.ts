import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { sendNotificationEmail } from "@/lib/email";

export async function POST(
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

    const { title, message } = await req.json();
    if (!title || !message) {
      return NextResponse.json({ error: "Title and message are required" }, { status: 400 });
    }

    const user = await db.user.findUnique({ where: { id: params.id } });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const notification = await db.notification.create({
      data: {
        userId: user.id,
        title,
        message,
        type: "ADMIN_MESSAGE",
      },
    });

    const emailSent = await sendNotificationEmail(user.email, title, message);

    return NextResponse.json({ notification, emailSent });
  } catch (error) {
    console.error("Admin message user error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { sendNotificationEmail } from "@/lib/email";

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

    const { status, reviewNote } = await req.json();
    if (status !== "VERIFIED" && status !== "REJECTED") {
      return NextResponse.json({ error: "Status must be VERIFIED or REJECTED" }, { status: 400 });
    }

    const qualification = await db.qualification.findUnique({
      where: { id: params.id },
      include: { user: { select: { id: true, email: true } } },
    });
    if (!qualification) {
      return NextResponse.json({ error: "Qualification not found" }, { status: 404 });
    }

    const updated = await db.qualification.update({
      where: { id: params.id },
      data: { status, reviewNote: reviewNote || null, reviewedAt: new Date() },
    });

    const title = status === "VERIFIED" ? "Qualification verified" : "Qualification rejected";
    const message =
      status === "VERIFIED"
        ? `Your qualification "${qualification.title}" from ${qualification.institution} has been verified.`
        : `Your qualification "${qualification.title}" from ${qualification.institution} was rejected.${reviewNote ? ` Reason: ${reviewNote}` : ""} Please correct the details and re-upload.`;

    await db.notification.create({
      data: { userId: qualification.user.id, title, message, type: "QUALIFICATION_REVIEW" },
    });
    await sendNotificationEmail(qualification.user.email, title, message);

    return NextResponse.json({ qualification: updated });
  } catch (error) {
    console.error("Qualification review error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

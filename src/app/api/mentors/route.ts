import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  try {
    const mentors = await db.mentor.findMany({
      where: { isAvailable: true },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ mentors });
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

    const { mentorId, date, message } = await req.json();
    if (!mentorId || !date) {
      return NextResponse.json({ error: "Mentor and date are required" }, { status: 400 });
    }

    const booking = await db.mentorshipBooking.create({
      data: {
        userId: session.id,
        mentorId,
        date: new Date(date),
        message: message || null,
      },
    });

    return NextResponse.json({ message: "Mentorship session booked", booking }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

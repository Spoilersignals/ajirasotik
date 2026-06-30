import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { hashPassword, generateToken } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { companyName, email, phone, password, description, website, ward, location } = body;

    if (!companyName || !email || !phone || !password || !ward || !location) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return NextResponse.json({ error: "Invalid email address" }, { status: 400 });
    }
    if (!/^\d{10}$/.test(phone)) {
      return NextResponse.json({ error: "Phone number must be exactly 10 digits" }, { status: 400 });
    }

    const existing = await db.employer.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "Email already registered" }, { status: 409 });
    }

    const hashedPassword = await hashPassword(password);

    const employer = await db.employer.create({
      data: {
        companyName,
        email,
        phone,
        password: hashedPassword,
        description: description || "",
        website: website || null,
        ward,
        location,
        isVerified: false,
        isApproved: false,
      },
    });

    return NextResponse.json({
      message: "Employer registration submitted. Awaiting admin approval.",
      employer: {
        id: employer.id,
        companyName: employer.companyName,
        email: employer.email,
      },
    }, { status: 201 });
  } catch (error: any) {
    console.error("Employer registration error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

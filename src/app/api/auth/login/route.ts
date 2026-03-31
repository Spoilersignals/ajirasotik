import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { verifyPassword, generateToken } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
    }

    // Check Youth user
    const user = await db.user.findUnique({ where: { email } });
    if (user) {
      const valid = await verifyPassword(password, user.password);
      if (!valid) {
        return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
      }
      const token = generateToken({ id: user.id, email: user.email, role: user.role });
      const response = NextResponse.json({
        message: "Login successful",
        role: user.role,
        user: { id: user.id, fullName: user.fullName, email: user.email, role: user.role },
      });
      response.cookies.set("auth-token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });
      return response;
    }

    // Check Employer
    const employer = await db.employer.findUnique({ where: { email } });
    if (employer) {
      const valid = await verifyPassword(password, employer.password);
      if (!valid) {
        return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
      }
      if (!employer.isApproved) {
        return NextResponse.json({ error: "Your employer account is pending approval" }, { status: 403 });
      }
      const token = generateToken({ id: employer.id, email: employer.email, role: "EMPLOYER" });
      const response = NextResponse.json({
        message: "Login successful",
        role: "EMPLOYER",
        user: { id: employer.id, companyName: employer.companyName, email: employer.email, role: "EMPLOYER" },
      });
      response.cookies.set("auth-token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });
      return response;
    }

    // Check Admin
    const admin = await db.admin.findUnique({ where: { email } });
    if (admin) {
      const valid = await verifyPassword(password, admin.password);
      if (!valid) {
        return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
      }
      const token = generateToken({ id: admin.id, email: admin.email, role: admin.role });
      const response = NextResponse.json({
        message: "Login successful",
        role: admin.role,
        totpEnabled: !!admin.totpEnabled,
        user: { id: admin.id, fullName: admin.fullName, email: admin.email, role: admin.role },
      });
      response.cookies.set("auth-token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });
      return response;
    }

    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  } catch (error: any) {
    console.error("Login error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

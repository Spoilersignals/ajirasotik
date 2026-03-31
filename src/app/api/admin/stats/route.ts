import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [totalUsers, totalEmployers, totalJobs, totalApplications, pendingEmployers, pendingJobs] = await Promise.all([
      db.user.count(),
      db.employer.count(),
      db.job.count(),
      db.application.count(),
      db.employer.count({ where: { isApproved: false } }),
      db.job.count({ where: { isApproved: false } }),
    ]);

    // Ward distribution
    const users = await db.user.findMany({ select: { ward: true } });
    const wardCounts: Record<string, number> = {};
    users.forEach((u) => {
      wardCounts[u.ward] = (wardCounts[u.ward] || 0) + 1;
    });
    const wardDistribution = Object.entries(wardCounts)
      .map(([ward, count]) => ({ ward, count }))
      .sort((a, b) => b.count - a.count);

    // Skills distribution
    const skillsCounts: Record<string, number> = {};
    users.forEach(() => {}); // Need skills
    const usersWithSkills = await db.user.findMany({ select: { skills: true } });
    usersWithSkills.forEach((u) => {
      u.skills.split(",").forEach((s) => {
        const skill = s.trim();
        if (skill) skillsCounts[skill] = (skillsCounts[skill] || 0) + 1;
      });
    });
    const skillsDistribution = Object.entries(skillsCounts)
      .map(([skill, count]) => ({ skill, count }))
      .sort((a, b) => b.count - a.count);

    return NextResponse.json({
      totalUsers,
      totalEmployers,
      totalJobs,
      totalApplications,
      pendingEmployers,
      pendingJobs,
      wardDistribution,
      skillsDistribution,
    });
  } catch (error) {
    console.error("Admin stats error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

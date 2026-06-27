import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getSession();
    if (!session || (session.role !== "ADMIN" && session.role !== "MANAGER")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const thirtyDaysAgo = new Date(todayStart);
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const [
      totalUsers,
      newToday,
      loginsToday,
      allUsers,
      allLoginLogs,
      allRegistrations,
    ] = await Promise.all([
      db.user.count(),
      db.user.count({ where: { createdAt: { gte: todayStart } } }),
      db.loginLog.count({ where: { createdAt: { gte: todayStart } } }),
      db.user.findMany({
        select: { ward: true, profession: true, skills: true, createdAt: true },
      }),
      db.loginLog.findMany({
        where: { createdAt: { gte: thirtyDaysAgo } },
        select: { createdAt: true },
      }),
      db.user.findMany({
        where: { createdAt: { gte: thirtyDaysAgo } },
        select: { createdAt: true },
      }),
    ]);

    // Ward distribution
    const wardCounts: Record<string, number> = {};
    allUsers.forEach((u) => {
      wardCounts[u.ward] = (wardCounts[u.ward] || 0) + 1;
    });
    const wardDistribution = Object.entries(wardCounts)
      .map(([ward, count]) => ({ ward, count }))
      .sort((a, b) => b.count - a.count);

    // Profession distribution
    const profCounts: Record<string, number> = {};
    allUsers.forEach((u) => {
      const prof = u.profession || "Unspecified";
      if (prof) profCounts[prof] = (profCounts[prof] || 0) + 1;
    });
    const professionDistribution = Object.entries(profCounts)
      .map(([profession, count]) => ({ profession, count }))
      .sort((a, b) => b.count - a.count);

    // Skills distribution
    const skillsCounts: Record<string, number> = {};
    allUsers.forEach((u) => {
      u.skills.split(",").forEach((s) => {
        const skill = s.trim();
        if (skill) skillsCounts[skill] = (skillsCounts[skill] || 0) + 1;
      });
    });
    const skillsDistribution = Object.entries(skillsCounts)
      .map(([skill, count]) => ({ skill, count }))
      .sort((a, b) => b.count - a.count);

    // Daily data for last 30 days
    const dailyRegistrations: { date: string; count: number }[] = [];
    const dailyLogins: { date: string; count: number }[] = [];

    for (let i = 29; i >= 0; i--) {
      const d = new Date(todayStart);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];

      const regCount = allRegistrations.filter((r) => {
        const rd = new Date(r.createdAt);
        return rd.getFullYear() === d.getFullYear() && rd.getMonth() === d.getMonth() && rd.getDate() === d.getDate();
      }).length;

      const loginCount = allLoginLogs.filter((l) => {
        const ld = new Date(l.createdAt);
        return ld.getFullYear() === d.getFullYear() && ld.getMonth() === d.getMonth() && ld.getDate() === d.getDate();
      }).length;

      dailyRegistrations.push({ date: dateStr, count: regCount });
      dailyLogins.push({ date: dateStr, count: loginCount });
    }

    return NextResponse.json({
      totalUsers,
      newToday,
      loginsToday,
      wardDistribution,
      professionDistribution,
      skillsDistribution,
      dailyRegistrations,
      dailyLogins,
    });
  } catch (error) {
    console.error("Admin stats error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

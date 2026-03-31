"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Briefcase, GraduationCap, Award, FileText, Bell, Star,
  MapPin, Mail, Phone, ChevronRight, Trophy, BookOpen,
  Rocket, Users, Settings, LogOut, Clock, CheckCircle,
} from "lucide-react";
import { getInitials, formatDate } from "@/lib/utils";

interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  ward: string;
  location: string;
  educationLevel: string;
  courseStudied: string;
  skills: string;
  careerInterests: string;
  points: number;
  isVerified: boolean;
  bio: string | null;
  profilePhoto: string | null;
  createdAt: string;
}

interface Application {
  id: string;
  status: string;
  createdAt: string;
  job: { title: string; employer: { companyName: string } };
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/user/profile").then((r) => r.json()),
      fetch("/api/applications").then((r) => r.json()),
    ])
      .then(([userData, appData]) => {
        if (userData.error) {
          router.push("/auth/login");
          return;
        }
        setUser(userData.user);
        setApplications(appData.applications || []);
      })
      .catch(() => router.push("/auth/login"))
      .finally(() => setLoading(false));
  }, [router]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  const statusColor: Record<string, string> = {
    PENDING: "bg-yellow-100 text-yellow-700",
    REVIEWED: "bg-blue-100 text-blue-700",
    SHORTLISTED: "bg-green-100 text-green-700",
    REJECTED: "bg-red-100 text-red-700",
    ACCEPTED: "bg-primary-100 text-primary-700",
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-primary-600 to-primary-800 text-white py-8 px-4">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-start md:items-center gap-6">
          <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center text-2xl font-bold">
            {getInitials(user.fullName)}
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold">{user.fullName}</h1>
            <div className="flex flex-wrap gap-3 text-primary-100 text-sm mt-1">
              <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {user.ward}</span>
              <span className="flex items-center gap-1"><GraduationCap className="w-3.5 h-3.5" /> {user.courseStudied}</span>
              <span className="flex items-center gap-1"><Trophy className="w-3.5 h-3.5" /> {user.points} points</span>
            </div>
          </div>
          <button onClick={handleLogout} className="flex items-center gap-2 text-primary-200 hover:text-white text-sm">
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="card text-center">
            <Briefcase className="w-8 h-8 text-primary-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{applications.length}</p>
            <p className="text-sm text-gray-500">Applications</p>
          </div>
          <div className="card text-center">
            <Star className="w-8 h-8 text-amber-500 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{user.points}</p>
            <p className="text-sm text-gray-500">Points</p>
          </div>
          <div className="card text-center">
            <Award className="w-8 h-8 text-secondary-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{user.isVerified ? "Yes" : "No"}</p>
            <p className="text-sm text-gray-500">Verified</p>
          </div>
          <div className="card text-center">
            <Bell className="w-8 h-8 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">Active</p>
            <p className="text-sm text-gray-500">Alerts</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Quick Actions */}
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { href: "/jobs", icon: Briefcase, label: "Find Jobs", color: "bg-primary-50 text-primary-600" },
                  { href: "/training", icon: BookOpen, label: "Training", color: "bg-secondary-50 text-secondary-600" },
                  { href: "/scholarships", icon: Award, label: "Scholarships", color: "bg-amber-50 text-amber-600" },
                  { href: "/cv-builder", icon: FileText, label: "Build CV", color: "bg-purple-50 text-purple-600" },
                  { href: "/freelancing", icon: GraduationCap, label: "Freelancing", color: "bg-cyan-50 text-cyan-600" },
                  { href: "/startups", icon: Rocket, label: "Startups", color: "bg-orange-50 text-orange-600" },
                  { href: "/mentorship", icon: Users, label: "Mentors", color: "bg-teal-50 text-teal-600" },
                  { href: "/forum", icon: Users, label: "Forum", color: "bg-indigo-50 text-indigo-600" },
                ].map((item) => (
                  <Link key={item.href} href={item.href} className={`flex flex-col items-center gap-2 p-4 rounded-xl ${item.color} hover:opacity-80 transition`}>
                    <item.icon className="w-6 h-6" />
                    <span className="text-xs font-medium">{item.label}</span>
                  </Link>
                ))}
              </div>
            </div>

            {/* Recent Applications */}
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">My Applications</h2>
                <Link href="/jobs" className="text-sm text-primary-600 hover:underline flex items-center gap-1">
                  Browse Jobs <ChevronRight className="w-3 h-3" />
                </Link>
              </div>
              {applications.length === 0 ? (
                <div className="text-center py-8">
                  <Briefcase className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                  <p className="text-gray-500">No applications yet</p>
                  <Link href="/jobs" className="text-primary-600 text-sm hover:underline">Start applying</Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {applications.slice(0, 5).map((app) => (
                    <div key={app.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium text-gray-900">{app.job.title}</p>
                        <p className="text-sm text-gray-500">{app.job.employer.companyName}</p>
                      </div>
                      <div className="text-right">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColor[app.status] || "bg-gray-100"}`}>
                          {app.status}
                        </span>
                        <p className="text-xs text-gray-400 mt-1">{formatDate(app.createdAt)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="space-y-6">
            {/* Profile Summary */}
            <div className="card">
              <h3 className="font-semibold text-gray-900 mb-3">Profile Summary</h3>
              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-2 text-gray-600">
                  <Mail className="w-4 h-4" /> {user.email}
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <Phone className="w-4 h-4" /> {user.phone}
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <MapPin className="w-4 h-4" /> {user.location}, {user.ward}
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <GraduationCap className="w-4 h-4" /> {user.educationLevel}
                </div>
              </div>
              <div className="mt-4 pt-3 border-t">
                <p className="text-xs text-gray-500 font-medium mb-2">Skills</p>
                <div className="flex flex-wrap gap-1.5">
                  {user.skills.split(",").map((skill) => (
                    <span key={skill} className="bg-primary-50 text-primary-700 text-xs px-2 py-0.5 rounded">{skill.trim()}</span>
                  ))}
                </div>
              </div>
            </div>

            {/* Leaderboard */}
            <div className="card bg-gradient-to-br from-amber-50 to-yellow-50 border-amber-200">
              <div className="flex items-center gap-2 mb-3">
                <Trophy className="w-5 h-5 text-amber-600" />
                <h3 className="font-semibold text-gray-900">Opportunity Points</h3>
              </div>
              <p className="text-3xl font-bold text-amber-600">{user.points}</p>
              <p className="text-sm text-gray-600 mt-1">Earn points by completing your profile, applying for jobs, and participating in training.</p>
              <Link href="/leaderboard" className="text-sm text-amber-600 hover:underline mt-3 inline-block">
                View Leaderboard →
              </Link>
            </div>

            {/* Member Since */}
            <div className="card">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Clock className="w-4 h-4" />
                <span>Member since {formatDate(user.createdAt)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

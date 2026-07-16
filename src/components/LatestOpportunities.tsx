"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Megaphone, Briefcase, GraduationCap, BookOpen, MapPin, ArrowRight } from "lucide-react";
import { cn, truncate, formatDate } from "@/lib/utils";

type FeedTab = "announcements" | "jobs" | "training" | "forum";

interface Post {
  id: string;
  title: string;
  content: string;
  category: string;
  imageUrl: string | null;
  createdAt: string;
}

interface Job {
  id: string;
  title: string;
  type: string;
  location: string;
  ward: string;
  salary: string | null;
  createdAt: string;
  employer: { companyName: string };
}

interface Training {
  id: string;
  title: string;
  provider: string;
  type: string;
  location: string | null;
  enrollmentLink: string | null;
  createdAt: string;
}

interface ForumPost {
  id: string;
  title: string;
  content: string;
  category: string;
  createdAt: string;
  user: { fullName: string; ward: string };
  commentCount: number;
}

const categoryBadge: Record<string, string> = {
  ANNOUNCEMENT: "bg-blue-100 text-blue-700",
  VACANCY: "bg-green-100 text-green-700",
  NEWS: "bg-purple-100 text-purple-700",
  EVENT: "bg-amber-100 text-amber-700",
};

const categoryLabel: Record<string, string> = {
  ANNOUNCEMENT: "Announcement",
  VACANCY: "Vacancy",
  NEWS: "News",
  EVENT: "Event / Rally",
};

export default function LatestOpportunities() {
  const [activeTab, setActiveTab] = useState<FeedTab>("announcements");
  const [posts, setPosts] = useState<Post[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [trainings, setTrainings] = useState<Training[]>([]);
  const [forumPosts, setForumPosts] = useState<ForumPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/posts").then((r) => r.json()).then((d) => setPosts(d.posts || [])),
      fetch("/api/jobs?limit=6").then((r) => r.json()).then((d) => setJobs((d.jobs || []).slice(0, 6))),
      fetch("/api/training?limit=6").then((r) => r.json()).then((d) => setTrainings((d.trainings || []).slice(0, 6))),
      fetch("/api/forum?limit=4").then((r) => r.json()).then((d) => {
        const raw = d.posts || [];
        setForumPosts(raw.map((p: any) => ({ ...p, commentCount: p.commentCount || 0 })));
      }),
    ]).finally(() => setLoading(false));
  }, []);

  const tabs: { id: FeedTab; label: string; icon: any; count?: number }[] = [
    { id: "announcements", label: "News & Updates", icon: Megaphone, count: posts.length },
    { id: "jobs", label: "Open Jobs", icon: Briefcase, count: jobs.length },
    { id: "training", label: "Training", icon: GraduationCap, count: trainings.length },
    { id: "forum", label: "Forum", icon: BookOpen, count: forumPosts.length },
  ];

  if (loading) {
    return (
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="card animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-20 mb-3" />
            <div className="h-5 bg-gray-200 rounded w-3/4 mb-2" />
            <div className="h-4 bg-gray-200 rounded w-full mb-1" />
            <div className="h-4 bg-gray-200 rounded w-2/3" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div>
      {/* Tab selector */}
      <div className="flex flex-wrap gap-2 mb-8 justify-center">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={cn(
              "flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium transition",
              activeTab === t.id
                ? "bg-primary-600 text-white shadow-sm"
                : "bg-white text-gray-600 border hover:bg-gray-50"
            )}
          >
            <t.icon className="w-4 h-4" /> {t.label}
            {t.count !== undefined && t.count > 0 && (
              <span className={cn("text-xs px-1.5 py-0.5 rounded-full", activeTab === t.id ? "bg-white/20 text-white" : "bg-gray-100 text-gray-500")}>
                {t.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Announcements / Posts */}
      {activeTab === "announcements" && (
        posts.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <Megaphone className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p>No announcements yet. Check back soon!</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post) => (
              <div key={post.id} className="card flex flex-col overflow-hidden p-0">
                {post.imageUrl && (
                  <img src={post.imageUrl} alt={post.title} className="w-full h-48 object-cover" />
                )}
                <div className="p-5 flex flex-col flex-1">
                  <span className={cn("inline-block rounded-full px-3 py-1 text-xs font-medium mb-2", categoryBadge[post.category] || "bg-gray-100 text-gray-700")}>
                    {categoryLabel[post.category] || post.category}
                  </span>
                  <h4 className="font-bold text-gray-900 text-base mb-2">{post.title}</h4>
                  <p className="text-sm text-gray-600 line-clamp-3 flex-1">{truncate(post.content, 160)}</p>
                  <p className="mt-3 text-xs text-gray-400">{formatDate(post.createdAt)}</p>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {/* Jobs */}
      {activeTab === "jobs" && (
        jobs.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <Briefcase className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p>No open jobs listed yet.</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {jobs.map((job) => (
              <Link key={job.id} href={`/jobs`} className="card hover:shadow-md transition-shadow block">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h4 className="font-semibold text-gray-900">{job.title}</h4>
                  <span className="shrink-0 text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">{job.type}</span>
                </div>
                <p className="text-sm text-primary-600 font-medium mb-2">{job.employer.companyName}</p>
                <p className="text-xs text-gray-500 flex items-center gap-1"><MapPin className="w-3 h-3" /> {job.location}, {job.ward}</p>
                {job.salary && <p className="text-xs text-gray-500 mt-1">Salary: {job.salary}</p>}
                <p className="text-xs text-gray-400 mt-3">{formatDate(job.createdAt)}</p>
              </Link>
            ))}
            <Link href="/jobs" className="card flex items-center justify-center gap-2 text-primary-600 font-medium hover:shadow-md transition-shadow border-dashed border-2 border-primary-200">
              <ArrowRight className="w-5 h-5" /> View All Jobs
            </Link>
          </div>
        )
      )}

      {/* Training */}
      {activeTab === "training" && (
        trainings.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <GraduationCap className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p>No training programs listed yet.</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {trainings.map((t) => (
              <div key={t.id} className="card hover:shadow-md transition-shadow">
                <span className="inline-block text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full mb-2">{t.type}</span>
                <h4 className="font-semibold text-gray-900 mb-1">{t.title}</h4>
                <p className="text-sm text-primary-600 font-medium">{t.provider}</p>
                {t.location && <p className="text-xs text-gray-500 mt-1 flex items-center gap-1"><MapPin className="w-3 h-3" />{t.location}</p>}
                {t.enrollmentLink && (
                  <a href={t.enrollmentLink} target="_blank" rel="noopener noreferrer" className="mt-3 text-sm text-primary-600 hover:underline flex items-center gap-1">
                    Enroll <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                )}
                <p className="text-xs text-gray-400 mt-3">{formatDate(t.createdAt)}</p>
              </div>
            ))}
          </div>
        )
      )}

      {/* Forum */}
      {activeTab === "forum" && (
        forumPosts.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p>No forum posts yet. <Link href="/forum" className="text-primary-600 hover:underline">Start a discussion!</Link></p>
          </div>
        ) : (
          <div className="space-y-4">
            {forumPosts.map((p) => (
              <Link key={p.id} href={`/forum/${p.id}`} className="card hover:shadow-md transition-shadow block">
                <div className="flex items-start gap-3">
                  <BookOpen className="w-5 h-5 text-indigo-600 mt-0.5 shrink-0" />
                  <div>
                    <h4 className="font-semibold text-gray-900">{p.title}</h4>
                    <p className="text-sm text-gray-600 line-clamp-2 mt-1">{p.content}</p>
                    <p className="text-xs text-gray-400 mt-2">{p.user.fullName} · {p.user.ward} · {p.commentCount} replies</p>
                  </div>
                </div>
              </Link>
            ))}
            <div className="text-center mt-4">
              <Link href="/forum" className="text-primary-600 hover:underline text-sm font-medium flex items-center justify-center gap-1">
                View All Forum Posts <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )
      )}
    </div>
  );
}

"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { MapPin, Clock, Briefcase, ChevronRight, Megaphone } from "lucide-react";
import { cn, truncate, formatDate } from "@/lib/utils";

interface Post {
  id: string;
  title: string;
  content: string;
  category: string;
  createdAt: string;
}

const categoryBadge: Record<string, string> = {
  ANNOUNCEMENT: "bg-blue-100 text-blue-700",
  VACANCY: "bg-green-100 text-green-700",
  NEWS: "bg-purple-100 text-purple-700",
};

const categoryLabel: Record<string, string> = {
  ANNOUNCEMENT: "Announcement",
  VACANCY: "Vacancy",
  NEWS: "News",
};

interface Job {
  id: string;
  title: string;
  description: string;
  type: string;
  location: string;
  ward: string;
  salary: string | null;
  applicationDeadline: string | null;
  createdAt: string;
  requiredSkills: string;
  employer: { companyName: string; location: string };
}

const typeBadge: Record<string, string> = {
  FULL_TIME: "bg-primary-100 text-primary-700",
  PART_TIME: "bg-secondary-100 text-secondary-700",
  CASUAL: "bg-amber-100 text-amber-700",
  INTERNSHIP: "bg-purple-100 text-purple-700",
};

const typeLabel: Record<string, string> = {
  FULL_TIME: "Full-time",
  PART_TIME: "Part-time",
  CASUAL: "Casual",
  INTERNSHIP: "Internship",
};

export default function LatestOpportunities() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/jobs?page=1&limit=6")
      .then((r) => r.json())
      .then((data) => setJobs(data.jobs || []))
      .catch(() => setJobs([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetch("/api/posts")
      .then((r) => r.json())
      .then((data) => setPosts(data.posts || []))
      .catch(() => setPosts([]));
  }, []);

  if (loading) {
    return (
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="card animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-20 mb-3" />
            <div className="h-5 bg-gray-200 rounded w-3/4 mb-2" />
            <div className="h-4 bg-gray-200 rounded w-full mb-1" />
            <div className="h-4 bg-gray-200 rounded w-2/3 mb-4" />
            <div className="h-8 bg-gray-200 rounded w-full mt-auto" />
          </div>
        ))}
      </div>
    );
  }

  if (jobs.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <p>No opportunities posted yet. Check back soon!</p>
      </div>
    );
  }

  return (
    <div>
      {posts.length > 0 && (
        <div className="mb-8">
          <h3 className="mb-4 text-lg font-semibold text-gray-900 flex items-center gap-2">
            <Megaphone className="h-5 w-5 text-primary-600" />
            Latest Posts
          </h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            {posts.map((post) => (
              <div key={post.id} className="card flex flex-col">
                <div className="mb-2">
                  <span className={cn("inline-block rounded-full px-3 py-1 text-xs font-medium", categoryBadge[post.category] || "bg-gray-100 text-gray-700")}>
                    {categoryLabel[post.category] || post.category}
                  </span>
                </div>
                <h4 className="mb-1 font-bold text-gray-900">{post.title}</h4>
                <p className="mb-2 text-sm text-gray-600 line-clamp-3">{truncate(post.content, 150)}</p>
                <p className="mt-auto text-xs text-gray-400">{formatDate(post.createdAt)}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {jobs.map((job) => (
        <div key={job.id} className="card flex flex-col">
          <div className="mb-3 flex items-start justify-between gap-2">
            <span className={cn("inline-block rounded-full px-3 py-1 text-xs font-medium", typeBadge[job.type] || "bg-gray-100")}>
              {typeLabel[job.type] || job.type}
            </span>
            {job.salary && (
              <span className="text-sm font-semibold text-primary-600">{job.salary}</span>
            )}
          </div>

          <h3 className="mb-1 text-lg font-semibold text-gray-900">{job.title}</h3>
          <p className="mb-3 text-sm text-gray-500">{job.employer.companyName}</p>
          <p className="mb-4 text-sm text-gray-600 line-clamp-2">{truncate(job.description, 120)}</p>

          <div className="mb-4 flex flex-wrap gap-3 text-xs text-gray-500">
            <span className="flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" /> {job.location}, {job.ward}
            </span>
            {job.applicationDeadline && (
              <span className="flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" /> {formatDate(job.applicationDeadline)}
              </span>
            )}
          </div>

          <div className="mt-auto flex gap-2 pt-2">
            <Link href={`/jobs/${job.id}`} className="btn-outline flex-1 text-center text-sm">
              View Details
            </Link>
            <Link href={`/jobs/${job.id}`} className="btn-primary flex-1 text-center text-sm">
              Apply Now
            </Link>
          </div>
        </div>
      ))}
      </div>
    </div>
  );
}

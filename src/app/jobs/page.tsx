"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Briefcase, MapPin, Clock, Search, Filter, Building2, ChevronRight } from "lucide-react";
import { formatDate, WARDS } from "@/lib/utils";

const JOB_TABS = ["ALL", "FULL_TIME", "PART_TIME", "CASUAL", "INTERNSHIP"];
const TAB_LABELS: Record<string, string> = {
  ALL: "All Jobs",
  FULL_TIME: "Full-time",
  PART_TIME: "Part-time",
  CASUAL: "Casual",
  INTERNSHIP: "Internship",
};

interface Job {
  id: string;
  title: string;
  description: string;
  type: string;
  requiredSkills: string;
  educationRequirement: string;
  location: string;
  ward: string;
  salary: string | null;
  applicationDeadline: string | null;
  createdAt: string;
  employer: { companyName: string; location: string; logo: string | null };
}

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("ALL");
  const [search, setSearch] = useState("");
  const [ward, setWard] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchJobs = async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (activeTab !== "ALL") params.set("type", activeTab);
    if (search) params.set("search", search);
    if (ward) params.set("ward", ward);
    params.set("page", page.toString());

    try {
      const res = await fetch(`/api/jobs?${params}`);
      const data = await res.json();
      setJobs(data.jobs || []);
      setTotalPages(data.totalPages || 1);
    } catch {
      setJobs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [activeTab, ward, page]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchJobs();
  };

  const typeBadgeColor: Record<string, string> = {
    FULL_TIME: "bg-primary-100 text-primary-700",
    PART_TIME: "bg-secondary-100 text-secondary-700",
    CASUAL: "bg-amber-100 text-amber-700",
    INTERNSHIP: "bg-purple-100 text-purple-700",
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-800 text-white py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Job & Internship Opportunities</h1>
          <p className="text-primary-100 text-lg">Find your next career opportunity in Sotik</p>

          <form onSubmit={handleSearch} className="mt-6 flex flex-col sm:flex-row gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
              <input
                type="text"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg text-gray-900 focus:ring-2 focus:ring-primary-300 outline-none"
                placeholder="Search jobs by title, skills..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select className="px-4 py-2.5 rounded-lg text-gray-900" value={ward} onChange={(e) => { setWard(e.target.value); setPage(1); }}>
              <option value="">All Wards</option>
              {WARDS.map((w) => <option key={w} value={w}>{w}</option>)}
            </select>
            <button type="submit" className="bg-white text-primary-700 font-medium px-6 py-2.5 rounded-lg hover:bg-primary-50 transition">
              Search
            </button>
          </form>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-4 mb-6">
          {JOB_TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => { setActiveTab(tab); setPage(1); }}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition ${
                activeTab === tab
                  ? "bg-primary-600 text-white"
                  : "bg-white text-gray-600 hover:bg-gray-100 border"
              }`}
            >
              {TAB_LABELS[tab]}
            </button>
          ))}
        </div>

        {/* Casual Jobs Link */}
        <Link href="/jobs/casual" className="flex items-center gap-2 bg-amber-50 text-amber-700 px-4 py-3 rounded-lg mb-6 hover:bg-amber-100 transition">
          <Briefcase className="w-5 h-5" />
          <span className="font-medium">Looking for casual/daily work?</span>
          <ChevronRight className="w-4 h-4 ml-auto" />
        </Link>

        {/* Jobs Grid */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full mx-auto" />
            <p className="text-gray-500 mt-4">Loading opportunities...</p>
          </div>
        ) : jobs.length === 0 ? (
          <div className="text-center py-16">
            <Briefcase className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-600">No jobs found</h3>
            <p className="text-gray-400 mt-2">Check back soon for new opportunities!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {jobs.map((job) => (
              <Link key={job.id} href={`/jobs/${job.id}`} className="card hover:shadow-lg group">
                <div className="flex items-start justify-between mb-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${typeBadgeColor[job.type] || "bg-gray-100 text-gray-600"}`}>
                    {TAB_LABELS[job.type] || job.type}
                  </span>
                  {job.salary && <span className="text-sm font-semibold text-primary-600">{job.salary}</span>}
                </div>
                <h3 className="text-lg font-semibold text-gray-900 group-hover:text-primary-600 transition">{job.title}</h3>
                <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                  <Building2 className="w-4 h-4" />
                  <span>{job.employer.companyName}</span>
                </div>
                <p className="text-sm text-gray-600 mt-3 line-clamp-2">{job.description}</p>
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {job.requiredSkills.split(",").slice(0, 3).map((skill) => (
                    <span key={skill} className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded">{skill.trim()}</span>
                  ))}
                </div>
                <div className="flex items-center justify-between mt-4 pt-3 border-t text-sm text-gray-500">
                  <div className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{job.ward}</span>
                  </div>
                  {job.applicationDeadline && (
                    <div className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{formatDate(job.applicationDeadline)}</span>
                    </div>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-8">
            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i}
                onClick={() => setPage(i + 1)}
                className={`w-10 h-10 rounded-lg text-sm font-medium ${
                  page === i + 1 ? "bg-primary-600 text-white" : "bg-white text-gray-600 border hover:bg-gray-50"
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

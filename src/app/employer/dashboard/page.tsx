"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Building2, Briefcase, Users, Search, Plus, Eye,
  MapPin, GraduationCap, LogOut, FileText, Download,
  ChevronRight, Filter, Loader2,
} from "lucide-react";
import { WARDS, EDUCATION_LEVELS, formatDate, getInitials } from "@/lib/utils";

interface Candidate {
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
  isVerified: boolean;
  badges: { name: string; type: string }[];
}

export default function EmployerDashboard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("search");
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({ ward: "", skills: "", educationLevel: "", search: "" });

  const searchCandidates = async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filters.ward) params.set("ward", filters.ward);
    if (filters.skills) params.set("skills", filters.skills);
    if (filters.educationLevel) params.set("educationLevel", filters.educationLevel);
    if (filters.search) params.set("search", filters.search);

    try {
      const res = await fetch(`/api/employer/talent-search?${params}`);
      const data = await res.json();
      if (data.error) {
        router.push("/auth/login");
        return;
      }
      setCandidates(data.candidates || []);
    } catch {
      setCandidates([]);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-secondary-700 text-white px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Building2 className="w-6 h-6" />
            <h1 className="text-lg font-bold">Employer Dashboard</h1>
          </div>
          <button onClick={handleLogout} className="flex items-center gap-2 text-secondary-200 hover:text-white text-sm">
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {[
            { id: "search", label: "Talent Search", icon: Search },
            { id: "jobs", label: "My Jobs", icon: Briefcase },
            { id: "post", label: "Post Job", icon: Plus },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition ${
                activeTab === tab.id ? "bg-secondary-600 text-white" : "bg-white text-gray-600 hover:bg-gray-50"
              }`}
            >
              <tab.icon className="w-4 h-4" /> {tab.label}
            </button>
          ))}
        </div>

        {/* Talent Search */}
        {activeTab === "search" && (
          <div>
            <div className="card mb-6">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Search className="w-5 h-5 text-secondary-600" /> Search Talent Database
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <input
                  type="text"
                  className="input-field"
                  placeholder="Search by name or skills..."
                  value={filters.search}
                  onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                />
                <select className="input-field" value={filters.ward} onChange={(e) => setFilters({ ...filters, ward: e.target.value })}>
                  <option value="">All Wards</option>
                  {WARDS.map((w) => <option key={w} value={w}>{w}</option>)}
                </select>
                <select className="input-field" value={filters.educationLevel} onChange={(e) => setFilters({ ...filters, educationLevel: e.target.value })}>
                  <option value="">All Education Levels</option>
                  {EDUCATION_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
                </select>
                <button onClick={searchCandidates} className="btn-secondary flex items-center justify-center gap-2">
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                  Search
                </button>
              </div>
            </div>

            {candidates.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {candidates.map((c) => (
                  <div key={c.id} className="card">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-12 h-12 bg-secondary-100 rounded-full flex items-center justify-center text-secondary-700 font-bold">
                        {getInitials(c.fullName)}
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{c.fullName}</h3>
                        <p className="text-sm text-gray-500">{c.courseStudied}</p>
                      </div>
                      {c.isVerified && (
                        <span className="ml-auto bg-green-100 text-green-700 text-xs px-2 py-0.5 rounded-full">Verified</span>
                      )}
                    </div>
                    <div className="space-y-1.5 text-sm text-gray-600">
                      <p className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> {c.location}, {c.ward}</p>
                      <p className="flex items-center gap-1.5"><GraduationCap className="w-3.5 h-3.5" /> {c.educationLevel}</p>
                    </div>
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {c.skills.split(",").slice(0, 4).map((s) => (
                        <span key={s} className="bg-gray-100 text-gray-600 text-xs px-2 py-0.5 rounded">{s.trim()}</span>
                      ))}
                    </div>
                    {c.badges.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {c.badges.map((b) => (
                          <span key={b.name} className="bg-primary-50 text-primary-700 text-xs px-2 py-0.5 rounded-full font-medium">✓ {b.name}</span>
                        ))}
                      </div>
                    )}
                    <div className="flex gap-2 mt-4 pt-3 border-t">
                      <button className="flex-1 btn-secondary text-sm py-2">View Profile</button>
                      <button className="flex-1 btn-outline text-sm py-2">Contact</button>
                    </div>
                  </div>
                ))}
              </div>
            ) : !loading ? (
              <div className="card text-center py-12">
                <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">Search the talent database to find candidates</p>
              </div>
            ) : null}
          </div>
        )}

        {/* Post Job */}
        {activeTab === "post" && (
          <div className="card max-w-2xl">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Plus className="w-5 h-5 text-secondary-600" /> Post a New Job
            </h2>
            <p className="text-sm text-gray-500 mb-4">Jobs are reviewed and approved by admin before being published.</p>
            <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); }}>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Job Title *</label>
                <input type="text" className="input-field" placeholder="e.g., Farm Manager" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Job Type *</label>
                <select className="input-field">
                  <option value="FULL_TIME">Full-time</option>
                  <option value="PART_TIME">Part-time</option>
                  <option value="CASUAL">Casual</option>
                  <option value="INTERNSHIP">Internship</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
                <textarea className="input-field" rows={4} placeholder="Describe the role and responsibilities..." />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Required Skills</label>
                  <input type="text" className="input-field" placeholder="e.g., Farming, Driving" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Education Requirement</label>
                  <select className="input-field">
                    <option value="">Any</option>
                    {EDUCATION_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Ward</label>
                  <select className="input-field">
                    {WARDS.map((w) => <option key={w} value={w}>{w}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                  <input type="text" className="input-field" placeholder="e.g., Sotik Town" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Salary (optional)</label>
                  <input type="text" className="input-field" placeholder="e.g., KSh 35,000/month" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Application Deadline</label>
                  <input type="date" className="input-field" />
                </div>
              </div>
              <button type="submit" className="btn-secondary w-full flex items-center justify-center gap-2">
                <Briefcase className="w-4 h-4" /> Post Job
              </button>
            </form>
          </div>
        )}

        {activeTab === "jobs" && (
          <div className="card text-center py-12">
            <Briefcase className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">Your posted jobs will appear here</p>
            <button onClick={() => setActiveTab("post")} className="btn-secondary mt-4">Post Your First Job</button>
          </div>
        )}
      </div>
    </div>
  );
}

"use client";

import { useState, useEffect } from "react";
import { Briefcase, MapPin, Phone, Users, Plus, Send, Loader2, DollarSign, Search, ChevronDown } from "lucide-react";
import { formatDate, WARDS } from "@/lib/utils";

const CATEGORIES = ["All", "Construction", "Farming", "Domestic", "Transport", "Event", "Sales", "Other"];

interface CasualJob {
  id: string;
  title: string;
  description: string;
  category: string;
  location: string;
  ward: string;
  pay: string;
  workersNeeded: number;
  contactPhone: string;
  postedBy: string;
  createdAt: string;
}

const emptyForm = { title: "", description: "", category: "Construction", location: "", ward: WARDS[0] as string, pay: "", workersNeeded: "1", contactPhone: "" };

export default function CasualJobsPage() {
  const [jobs, setJobs] = useState<CasualJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState("");
  const [wardFilter, setWardFilter] = useState("");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState("");

  const fetchJobs = () => {
    const params = new URLSearchParams();
    if (categoryFilter && categoryFilter !== "All") params.set("category", categoryFilter);
    if (wardFilter) params.set("ward", wardFilter);
    if (search) params.set("search", search);
    setLoading(true);
    fetch(`/api/casual-jobs?${params}`)
      .then((r) => r.json())
      .then((data) => setJobs(data.jobs || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchJobs(); }, [categoryFilter, wardFilter]);

  const handleSearch = (e: React.FormEvent) => { e.preventDefault(); fetchJobs(); };

  const submitJob = async () => {
    if (!form.title || !form.description || !form.location || !form.pay || !form.contactPhone) {
      setMsg("Please fill in all required fields.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/casual-jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setMsg("Job posted successfully!");
        setShowForm(false);
        setForm(emptyForm);
        fetchJobs();
      } else {
        const d = await res.json();
        setMsg(d.error === "Unauthorized" ? "Please log in to post a job." : d.error || "Failed to post job.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-amber-500 to-orange-600 text-white py-12 px-4">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Casual Jobs</h1>
          <p className="text-amber-100 text-lg">Short-term and daily jobs posted by community members in Sotik</p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8">
        {msg && (
          <div className={`mb-6 px-4 py-3 rounded-lg text-sm flex justify-between ${msg.includes("success") ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
            <span>{msg}</span>
            <button onClick={() => setMsg("")} className="font-bold">×</button>
          </div>
        )}

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-3 mb-6">
          <form onSubmit={handleSearch} className="flex gap-2 flex-1 min-w-[200px]">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <input
                className="input-field pl-9"
                placeholder="Search jobs..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <button type="submit" className="btn-primary">Search</button>
          </form>
          <select className="input-field w-auto" value={wardFilter} onChange={(e) => setWardFilter(e.target.value)}>
            <option value="">All Wards</option>
            {WARDS.map((w) => <option key={w} value={w}>{w}</option>)}
          </select>
          <button onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" /> Post a Job
          </button>
        </div>

        {/* Category filters */}
        <div className="flex flex-wrap gap-2 mb-6">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCategoryFilter(c === "All" ? "" : c)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition ${
                (c === "All" && !categoryFilter) || categoryFilter === c
                  ? "bg-amber-500 text-white"
                  : "bg-white text-gray-600 border hover:bg-gray-50"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {/* Post form */}
        {showForm && (
          <div className="card mb-8">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Plus className="w-5 h-5 text-amber-500" /> Post a Casual Job
            </h3>
            <div className="space-y-3">
              <input className="input-field" placeholder="Job title *" value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} />
              <textarea className="input-field" rows={3} placeholder="Description — what will workers do? *" value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} />
              <div className="grid grid-cols-2 gap-3">
                <select className="input-field" value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}>
                  {CATEGORIES.filter((c) => c !== "All").map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <select className="input-field" value={form.ward} onChange={(e) => setForm((p) => ({ ...p, ward: e.target.value }))}>
                  {WARDS.map((w) => <option key={w} value={w}>{w}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input className="input-field" placeholder="Location (village/area) *" value={form.location} onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))} />
                <input className="input-field" placeholder="Pay (e.g. Ksh 500/day) *" value={form.pay} onChange={(e) => setForm((p) => ({ ...p, pay: e.target.value }))} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input type="number" className="input-field" min={1} placeholder="Workers needed" value={form.workersNeeded} onChange={(e) => setForm((p) => ({ ...p, workersNeeded: e.target.value }))} />
                <input className="input-field" placeholder="Contact phone *" value={form.contactPhone} onChange={(e) => setForm((p) => ({ ...p, contactPhone: e.target.value }))} />
              </div>
              <div className="flex gap-2">
                <button onClick={submitJob} disabled={submitting} className="btn-primary flex items-center gap-2">
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  {submitting ? "Posting..." : "Post Job"}
                </button>
                <button onClick={() => setShowForm(false)} className="btn-outline">Cancel</button>
              </div>
            </div>
          </div>
        )}

        {/* Jobs list */}
        {loading ? (
          <div className="text-center py-12"><Loader2 className="w-8 h-8 animate-spin text-amber-500 mx-auto" /></div>
        ) : jobs.length === 0 ? (
          <div className="text-center py-16">
            <Briefcase className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-600">No casual jobs posted yet</h3>
            <p className="text-gray-400 mt-2">Be the first to post a job in your community!</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 gap-4">
            {jobs.map((job) => (
              <div key={job.id} className="card hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h3 className="font-semibold text-gray-900">{job.title}</h3>
                  <span className="shrink-0 text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-medium">{job.category}</span>
                </div>
                <p className="text-sm text-gray-600 mb-3 line-clamp-2">{job.description}</p>
                <div className="space-y-1.5 text-sm text-gray-500">
                  <div className="flex items-center gap-2"><MapPin className="w-3.5 h-3.5 shrink-0" /> {job.location}, {job.ward}</div>
                  <div className="flex items-center gap-2"><DollarSign className="w-3.5 h-3.5 shrink-0" /> {job.pay}</div>
                  <div className="flex items-center gap-2"><Users className="w-3.5 h-3.5 shrink-0" /> {job.workersNeeded} worker{job.workersNeeded !== 1 ? "s" : ""} needed</div>
                  <div className="flex items-center gap-2"><Phone className="w-3.5 h-3.5 shrink-0" />
                    <a href={`tel:${job.contactPhone}`} className="text-primary-600 hover:underline">{job.contactPhone}</a>
                  </div>
                </div>
                <p className="text-xs text-gray-400 mt-3">{formatDate(job.createdAt)}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

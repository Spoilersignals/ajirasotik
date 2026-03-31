"use client";

import { useState, useEffect } from "react";
import { Hammer, MapPin, Users, Phone, DollarSign, Search } from "lucide-react";
import { WARDS } from "@/lib/utils";

const CATEGORIES = ["Farm Work", "Construction", "Painting", "Electrical", "Events", "Cleaning", "Other"];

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
  createdAt: string;
}

export default function CasualJobsPage() {
  const [jobs, setJobs] = useState<CasualJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("");
  const [ward, setWard] = useState("");

  useEffect(() => {
    const params = new URLSearchParams();
    if (category) params.set("category", category);
    if (ward) params.set("ward", ward);

    fetch(`/api/casual-jobs?${params}`)
      .then((r) => r.json())
      .then((data) => setJobs(data.jobs || []))
      .finally(() => setLoading(false));
  }, [category, ward]);

  const categoryColor: Record<string, string> = {
    "Farm Work": "bg-green-100 text-green-700",
    "Construction": "bg-orange-100 text-orange-700",
    "Painting": "bg-blue-100 text-blue-700",
    "Electrical": "bg-yellow-100 text-yellow-700",
    "Events": "bg-purple-100 text-purple-700",
    "Cleaning": "bg-cyan-100 text-cyan-700",
    "Other": "bg-gray-100 text-gray-700",
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-amber-500 to-orange-600 text-white py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Casual Jobs Marketplace</h1>
          <p className="text-amber-100 text-lg">Find local informal work opportunities — daily pay available</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-8">
          <button onClick={() => setCategory("")} className={`px-4 py-2 rounded-full text-sm font-medium transition ${!category ? "bg-amber-600 text-white" : "bg-white text-gray-600 border hover:bg-gray-50"}`}>
            All Categories
          </button>
          {CATEGORIES.map((cat) => (
            <button key={cat} onClick={() => setCategory(cat)} className={`px-4 py-2 rounded-full text-sm font-medium transition ${category === cat ? "bg-amber-600 text-white" : "bg-white text-gray-600 border hover:bg-gray-50"}`}>
              {cat}
            </button>
          ))}
          <select className="px-4 py-2 rounded-full text-sm border bg-white" value={ward} onChange={(e) => setWard(e.target.value)}>
            <option value="">All Wards</option>
            {WARDS.map((w) => <option key={w} value={w}>{w}</option>)}
          </select>
        </div>

        {/* Sample data notice */}
        <div className="bg-amber-50 text-amber-700 px-4 py-3 rounded-lg mb-6 text-sm">
          💡 Example: &quot;Need 5 workers for tea farm harvesting – KSh 800 per day – Ndanai&quot;
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin w-8 h-8 border-4 border-amber-600 border-t-transparent rounded-full mx-auto" />
          </div>
        ) : jobs.length === 0 ? (
          <div className="text-center py-16">
            <Hammer className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-600">No casual jobs posted yet</h3>
            <p className="text-gray-400 mt-2">Check back soon for daily work opportunities!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {jobs.map((job) => (
              <div key={job.id} className="card">
                <div className="flex items-start justify-between mb-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${categoryColor[job.category] || categoryColor.Other}`}>
                    {job.category}
                  </span>
                  <span className="text-lg font-bold text-primary-600">{job.pay}</span>
                </div>
                <h3 className="text-lg font-semibold text-gray-900">{job.title}</h3>
                <p className="text-sm text-gray-600 mt-2">{job.description}</p>
                <div className="flex flex-wrap gap-4 mt-4 text-sm text-gray-500">
                  <div className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {job.location}, {job.ward}</div>
                  <div className="flex items-center gap-1"><Users className="w-4 h-4" /> {job.workersNeeded} workers needed</div>
                </div>
                <div className="flex items-center justify-between mt-4 pt-3 border-t">
                  <div className="flex items-center gap-1 text-sm text-gray-500">
                    <Phone className="w-4 h-4" /> {job.contactPhone}
                  </div>
                  <a href={`tel:${job.contactPhone}`} className="btn-primary text-sm py-2 px-4">
                    Apply Instantly
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

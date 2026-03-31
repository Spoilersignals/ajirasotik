"use client";

import { useState, useEffect } from "react";
import { Award, Calendar, ExternalLink, DollarSign, Users } from "lucide-react";
import { formatDate } from "@/lib/utils";

const TYPES = ["", "SCHOLARSHIP", "GRANT", "FUND", "COMPETITION"];
const TYPE_LABELS: Record<string, string> = {
  "": "All Opportunities",
  SCHOLARSHIP: "Scholarships",
  GRANT: "Grants",
  FUND: "Youth Funds",
  COMPETITION: "Competitions",
};

interface Scholarship {
  id: string;
  title: string;
  description: string;
  provider: string;
  type: string;
  amount: string | null;
  eligibility: string;
  applicationLink: string | null;
  deadline: string | null;
  createdAt: string;
}

export default function ScholarshipsPage() {
  const [scholarships, setScholarships] = useState<Scholarship[]>([]);
  const [loading, setLoading] = useState(true);
  const [type, setType] = useState("");

  useEffect(() => {
    const params = new URLSearchParams();
    if (type) params.set("type", type);
    fetch(`/api/scholarships?${params}`)
      .then((r) => r.json())
      .then((data) => setScholarships(data.scholarships || []))
      .finally(() => setLoading(false));
  }, [type]);

  const typeColor: Record<string, string> = {
    SCHOLARSHIP: "bg-blue-100 text-blue-700",
    GRANT: "bg-green-100 text-green-700",
    FUND: "bg-amber-100 text-amber-700",
    COMPETITION: "bg-purple-100 text-purple-700",
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-accent-500 to-amber-600 text-white py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Scholarships & Funding</h1>
          <p className="text-amber-100 text-lg">Access scholarships, grants, youth funds, and business competitions</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex flex-wrap gap-2 mb-8">
          {TYPES.map((t) => (
            <button
              key={t}
              onClick={() => setType(t)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                type === t ? "bg-amber-600 text-white" : "bg-white text-gray-600 border hover:bg-gray-50"
              }`}
            >
              {TYPE_LABELS[t]}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin w-8 h-8 border-4 border-amber-600 border-t-transparent rounded-full mx-auto" />
          </div>
        ) : scholarships.length === 0 ? (
          <div className="text-center py-16">
            <Award className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-600">No scholarships found</h3>
            <p className="text-gray-400 mt-2">New funding opportunities are posted regularly!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {scholarships.map((s) => (
              <div key={s.id} className="card">
                <div className="flex items-start justify-between mb-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${typeColor[s.type] || "bg-gray-100"}`}>
                    {TYPE_LABELS[s.type] || s.type}
                  </span>
                  {s.amount && (
                    <span className="flex items-center gap-1 text-lg font-bold text-primary-600">
                      <DollarSign className="w-4 h-4" /> {s.amount}
                    </span>
                  )}
                </div>
                <h3 className="text-lg font-semibold text-gray-900">{s.title}</h3>
                <p className="text-sm text-gray-500">{s.provider}</p>
                <p className="text-sm text-gray-600 mt-3 line-clamp-3">{s.description}</p>
                <div className="bg-gray-50 rounded-lg px-3 py-2 mt-3">
                  <p className="text-xs text-gray-500 font-medium">Eligibility</p>
                  <p className="text-sm text-gray-700">{s.eligibility}</p>
                </div>
                {s.deadline && (
                  <div className="flex items-center gap-1 text-sm text-red-600 mt-3">
                    <Calendar className="w-3.5 h-3.5" /> Deadline: {formatDate(s.deadline)}
                  </div>
                )}
                <div className="mt-4 pt-3 border-t">
                  {s.applicationLink ? (
                    <a href={s.applicationLink} target="_blank" rel="noopener noreferrer" className="btn-primary text-sm py-2 px-4 inline-flex items-center gap-1">
                      <ExternalLink className="w-3.5 h-3.5" /> Apply Now
                    </a>
                  ) : (
                    <button className="btn-primary text-sm py-2 px-4">Apply</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

"use client";

import { useState, useEffect } from "react";
import { GraduationCap, MapPin, Globe, Calendar, ExternalLink, BookOpen } from "lucide-react";
import { formatDate } from "@/lib/utils";

const TYPES = ["", "TECHNICAL", "DIGITAL", "WORKSHOP", "NGO", "GOVERNMENT"];
const TYPE_LABELS: Record<string, string> = {
  "": "All Programs",
  TECHNICAL: "Technical Courses",
  DIGITAL: "Digital Skills",
  WORKSHOP: "Workshops",
  NGO: "NGO Programs",
  GOVERNMENT: "Government Training",
};

interface Training {
  id: string;
  title: string;
  description: string;
  provider: string;
  type: string;
  location: string | null;
  ward: string | null;
  isOnline: boolean;
  enrollmentLink: string | null;
  startDate: string | null;
  endDate: string | null;
  createdAt: string;
}

export default function TrainingPage() {
  const [trainings, setTrainings] = useState<Training[]>([]);
  const [loading, setLoading] = useState(true);
  const [type, setType] = useState("");

  useEffect(() => {
    const params = new URLSearchParams();
    if (type) params.set("type", type);
    fetch(`/api/training?${params}`)
      .then((r) => r.json())
      .then((data) => setTrainings(data.trainings || []))
      .finally(() => setLoading(false));
  }, [type]);

  const typeColor: Record<string, string> = {
    TECHNICAL: "bg-blue-100 text-blue-700",
    DIGITAL: "bg-purple-100 text-purple-700",
    WORKSHOP: "bg-green-100 text-green-700",
    NGO: "bg-amber-100 text-amber-700",
    GOVERNMENT: "bg-red-100 text-red-700",
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-secondary-600 to-secondary-800 text-white py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Training & Skills Development</h1>
          <p className="text-secondary-100 text-lg">Upgrade your skills with free and affordable training programs</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex flex-wrap gap-2 mb-8">
          {TYPES.map((t) => (
            <button
              key={t}
              onClick={() => setType(t)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                type === t ? "bg-secondary-600 text-white" : "bg-white text-gray-600 border hover:bg-gray-50"
              }`}
            >
              {TYPE_LABELS[t]}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin w-8 h-8 border-4 border-secondary-600 border-t-transparent rounded-full mx-auto" />
          </div>
        ) : trainings.length === 0 ? (
          <div className="text-center py-16">
            <GraduationCap className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-600">No training programs found</h3>
            <p className="text-gray-400 mt-2">New programs are added regularly. Check back soon!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {trainings.map((t) => (
              <div key={t.id} className="card">
                <div className="flex items-start justify-between mb-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${typeColor[t.type] || "bg-gray-100"}`}>
                    {TYPE_LABELS[t.type] || t.type}
                  </span>
                  {t.isOnline && (
                    <span className="flex items-center gap-1 text-xs text-green-600">
                      <Globe className="w-3 h-3" /> Online
                    </span>
                  )}
                </div>
                <h3 className="text-lg font-semibold text-gray-900">{t.title}</h3>
                <p className="text-sm text-gray-500 mt-1">{t.provider}</p>
                <p className="text-sm text-gray-600 mt-3 line-clamp-3">{t.description}</p>
                <div className="flex flex-wrap gap-3 mt-4 text-sm text-gray-500">
                  {t.location && (
                    <div className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {t.location}</div>
                  )}
                  {t.startDate && (
                    <div className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {formatDate(t.startDate)}</div>
                  )}
                </div>
                <div className="mt-4 pt-3 border-t">
                  {t.enrollmentLink ? (
                    <a href={t.enrollmentLink} target="_blank" rel="noopener noreferrer" className="btn-secondary text-sm py-2 px-4 inline-flex items-center gap-1">
                      <ExternalLink className="w-3.5 h-3.5" /> Enroll Now
                    </a>
                  ) : (
                    <button className="btn-secondary text-sm py-2 px-4">Apply to Enroll</button>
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

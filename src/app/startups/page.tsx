"use client";

import { useState, useEffect } from "react";
import { Rocket, Lightbulb, DollarSign, Send, Loader2, Check, Trophy, Users } from "lucide-react";
import { getInitials, formatDate } from "@/lib/utils";

interface StartupIdea {
  id: string;
  title: string;
  description: string;
  category: string;
  fundingNeeded: string | null;
  status: string;
  createdAt: string;
  user: { fullName: string; ward: string };
}

const CATEGORIES = ["Technology", "Agriculture", "Education", "Healthcare", "Retail", "Services", "Manufacturing", "Other"];

export default function StartupsPage() {
  const [ideas, setIdeas] = useState<StartupIdea[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", category: "Technology", fundingNeeded: "" });

  useEffect(() => {
    fetch("/api/startups")
      .then((r) => r.json())
      .then((data) => setIdeas(data.ideas || []))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async () => {
    if (!form.title || !form.description) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/startups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setSubmitted(true);
        setShowForm(false);
        const data = await fetch("/api/startups").then((r) => r.json());
        setIdeas(data.ideas || []);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const statusColor: Record<string, string> = {
    SUBMITTED: "bg-yellow-100 text-yellow-700",
    REVIEWING: "bg-blue-100 text-blue-700",
    APPROVED: "bg-green-100 text-green-700",
    FUNDED: "bg-purple-100 text-purple-700",
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-orange-500 to-rose-600 text-white py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Youth Startup Incubator</h1>
          <p className="text-orange-100 text-lg">Submit your business ideas, get mentorship, and access funding</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="card text-center">
            <Lightbulb className="w-10 h-10 text-amber-500 mx-auto mb-3" />
            <h3 className="font-bold text-gray-900">Submit Ideas</h3>
            <p className="text-sm text-gray-600 mt-1">Share your startup concept for review</p>
          </div>
          <div className="card text-center">
            <Trophy className="w-10 h-10 text-amber-500 mx-auto mb-3" />
            <h3 className="font-bold text-gray-900">Competitions</h3>
            <p className="text-sm text-gray-600 mt-1">Participate in innovation challenges</p>
          </div>
          <div className="card text-center">
            <Users className="w-10 h-10 text-amber-500 mx-auto mb-3" />
            <h3 className="font-bold text-gray-900">Mentorship</h3>
            <p className="text-sm text-gray-600 mt-1">Get guidance from experienced mentors</p>
          </div>
        </div>

        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Submitted Ideas</h2>
          <button onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-2">
            <Rocket className="w-4 h-4" /> Submit Idea
          </button>
        </div>

        {submitted && (
          <div className="bg-green-50 text-green-700 px-4 py-3 rounded-lg mb-6 flex items-center gap-2">
            <Check className="w-5 h-5" /> Your startup idea has been submitted for review!
          </div>
        )}

        {showForm && (
          <div className="card mb-8">
            <h3 className="text-lg font-semibold mb-4">Submit Your Startup Idea</h3>
            <div className="space-y-3">
              <input type="text" className="input-field" placeholder="Startup Name / Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              <select className="input-field" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <textarea className="input-field" rows={4} placeholder="Describe your business idea in detail..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              <input type="text" className="input-field" placeholder="Funding needed (e.g., KSh 100,000)" value={form.fundingNeeded} onChange={(e) => setForm({ ...form, fundingNeeded: e.target.value })} />
              <div className="flex gap-2">
                <button onClick={handleSubmit} disabled={submitting} className="btn-primary flex items-center gap-2">
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  {submitting ? "Submitting..." : "Submit Idea"}
                </button>
                <button onClick={() => setShowForm(false)} className="btn-outline">Cancel</button>
              </div>
            </div>
          </div>
        )}

        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin w-8 h-8 border-4 border-orange-600 border-t-transparent rounded-full mx-auto" />
          </div>
        ) : ideas.length === 0 ? (
          <div className="text-center py-16">
            <Rocket className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-600">No startup ideas yet</h3>
            <p className="text-gray-400 mt-2">Be the first to submit your business idea!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {ideas.map((idea) => (
              <div key={idea.id} className="card">
                <div className="flex items-start justify-between mb-2">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColor[idea.status] || "bg-gray-100"}`}>
                    {idea.status}
                  </span>
                  <span className="text-xs text-gray-400">{formatDate(idea.createdAt)}</span>
                </div>
                <h3 className="text-lg font-bold text-gray-900">{idea.title}</h3>
                <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded">{idea.category}</span>
                <p className="text-sm text-gray-600 mt-3 line-clamp-3">{idea.description}</p>
                {idea.fundingNeeded && (
                  <div className="flex items-center gap-1 text-sm text-primary-600 mt-3">
                    <DollarSign className="w-4 h-4" /> Funding needed: {idea.fundingNeeded}
                  </div>
                )}
                <div className="flex items-center gap-2 mt-4 pt-3 border-t text-sm text-gray-500">
                  <div className="w-6 h-6 bg-primary-100 rounded-full flex items-center justify-center text-primary-700 font-bold text-xs">
                    {getInitials(idea.user.fullName)}
                  </div>
                  {idea.user.fullName} · {idea.user.ward}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

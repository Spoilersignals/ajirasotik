"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { MessageSquare, ThumbsUp, Clock, Plus, Send, User, Loader2 } from "lucide-react";
import { formatDate, getInitials } from "@/lib/utils";

const CATEGORIES = [
  { value: "", label: "All Topics" },
  { value: "JOB_LEADS", label: "Job Leads" },
  { value: "BUSINESS_IDEAS", label: "Business Ideas" },
  { value: "TRAINING", label: "Training" },
  { value: "SKILL_EXCHANGE", label: "Skill Exchange" },
];

interface Post {
  id: string;
  title: string;
  content: string;
  category: string;
  likes: number;
  commentCount: number;
  createdAt: string;
  user: { fullName: string; ward: string };
}

export default function ForumPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [newPost, setNewPost] = useState({ title: "", content: "", category: "JOB_LEADS" });

  useEffect(() => {
    const params = new URLSearchParams();
    if (category) params.set("category", category);
    fetch(`/api/forum?${params}`)
      .then((r) => r.json())
      .then((data) => setPosts(data.posts || []))
      .finally(() => setLoading(false));
  }, [category]);

  const handleSubmit = async () => {
    if (!newPost.title || !newPost.content) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/forum", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newPost),
      });
      if (res.ok) {
        setShowForm(false);
        setNewPost({ title: "", content: "", category: "JOB_LEADS" });
        // Refresh
        const params = new URLSearchParams();
        if (category) params.set("category", category);
        const data = await fetch(`/api/forum?${params}`).then((r) => r.json());
        setPosts(data.posts || []);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const catColor: Record<string, string> = {
    JOB_LEADS: "bg-green-100 text-green-700",
    BUSINESS_IDEAS: "bg-blue-100 text-blue-700",
    TRAINING: "bg-purple-100 text-purple-700",
    SKILL_EXCHANGE: "bg-amber-100 text-amber-700",
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-indigo-600 to-purple-700 text-white py-12 px-4">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Youth Community Forum</h1>
          <p className="text-indigo-200 text-lg">Share job leads, business ideas, and connect with other youth</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c.value}
                onClick={() => setCategory(c.value)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                  category === c.value ? "bg-indigo-600 text-white" : "bg-white text-gray-600 border hover:bg-gray-50"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
          <button onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" /> New Post
          </button>
        </div>

        {/* New Post Form */}
        {showForm && (
          <div className="card mb-8">
            <h3 className="text-lg font-semibold mb-4">Create New Post</h3>
            <div className="space-y-3">
              <input
                type="text"
                className="input-field"
                placeholder="Post Title"
                value={newPost.title}
                onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
              />
              <select
                className="input-field"
                value={newPost.category}
                onChange={(e) => setNewPost({ ...newPost, category: e.target.value })}
              >
                {CATEGORIES.filter((c) => c.value).map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
              <textarea
                className="input-field"
                rows={4}
                placeholder="Share your thoughts..."
                value={newPost.content}
                onChange={(e) => setNewPost({ ...newPost, content: e.target.value })}
              />
              <div className="flex gap-2">
                <button onClick={handleSubmit} disabled={submitting} className="btn-primary flex items-center gap-2">
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  {submitting ? "Posting..." : "Post"}
                </button>
                <button onClick={() => setShowForm(false)} className="btn-outline">Cancel</button>
              </div>
            </div>
          </div>
        )}

        {/* Posts */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full mx-auto" />
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-16">
            <MessageSquare className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-600">No posts yet</h3>
            <p className="text-gray-400 mt-2">Be the first to start a discussion!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {posts.map((post) => (
              <Link key={post.id} href={`/forum/${post.id}`} className="card hover:shadow-md block">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center text-primary-700 font-bold text-sm flex-shrink-0">
                    {getInitials(post.user.fullName)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-lg font-semibold text-gray-900">{post.title}</h3>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium flex-shrink-0 ${catColor[post.category] || "bg-gray-100"}`}>
                        {CATEGORIES.find((c) => c.value === post.category)?.label || post.category}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mt-1 line-clamp-2">{post.content}</p>
                    <div className="flex items-center gap-4 mt-3 text-sm text-gray-500">
                      <span>{post.user.fullName}</span>
                      <span>·</span>
                      <span>{post.user.ward}</span>
                      <span>·</span>
                      <div className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {formatDate(post.createdAt)}</div>
                      <div className="flex items-center gap-1"><ThumbsUp className="w-3.5 h-3.5" /> {post.likes}</div>
                      <div className="flex items-center gap-1"><MessageSquare className="w-3.5 h-3.5" /> {post.commentCount}</div>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

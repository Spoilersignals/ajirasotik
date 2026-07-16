"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { MessageSquare, ThumbsUp, Clock, ArrowLeft, Send, Loader2, User } from "lucide-react";
import { formatDate, getInitials } from "@/lib/utils";

const CATEGORY_LABEL: Record<string, string> = {
  JOB_LEADS: "Job Leads",
  BUSINESS_IDEAS: "Business Ideas",
  TRAINING: "Training",
  SKILL_EXCHANGE: "Skill Exchange",
};

const CAT_COLOR: Record<string, string> = {
  JOB_LEADS: "bg-green-100 text-green-700",
  BUSINESS_IDEAS: "bg-blue-100 text-blue-700",
  TRAINING: "bg-purple-100 text-purple-700",
  SKILL_EXCHANGE: "bg-amber-100 text-amber-700",
};

interface Comment {
  id: string;
  content: string;
  createdAt: string;
  user: { id: string; fullName: string; profilePhoto: string | null };
}

interface Post {
  id: string;
  title: string;
  content: string;
  category: string;
  likes: number;
  createdAt: string;
  user: { id: string; fullName: string; ward: string; profilePhoto: string | null };
  comments: Comment[];
}

export default function ForumPostPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [commentError, setCommentError] = useState("");

  useEffect(() => {
    fetch(`/api/forum/${id}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error) router.push("/forum");
        else setPost(data.post);
      })
      .finally(() => setLoading(false));
  }, [id, router]);

  const submitComment = async () => {
    if (!comment.trim()) return;
    setSubmitting(true);
    setCommentError("");
    try {
      const res = await fetch(`/api/forum/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: comment }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) {
          setCommentError("Please log in to comment.");
        } else {
          setCommentError(data.error || "Failed to post comment");
        }
      } else {
        setPost((prev) => prev ? { ...prev, comments: [...prev.comments, data.comment] } : prev);
        setComment("");
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
      </div>
    );
  }

  if (!post) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-indigo-600 to-purple-700 text-white py-8 px-4">
        <div className="max-w-3xl mx-auto">
          <Link href="/forum" className="flex items-center gap-2 text-indigo-200 hover:text-white text-sm mb-4">
            <ArrowLeft className="w-4 h-4" /> Back to Forum
          </Link>
          <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium mb-3 ${CAT_COLOR[post.category] || "bg-gray-100 text-gray-700"}`}>
            {CATEGORY_LABEL[post.category] || post.category}
          </span>
          <h1 className="text-2xl md:text-3xl font-bold">{post.title}</h1>
          <div className="flex items-center gap-3 mt-3 text-indigo-200 text-sm">
            <span>{post.user.fullName}</span>
            <span>·</span>
            <span>{post.user.ward}</span>
            <span>·</span>
            <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {formatDate(post.createdAt)}</span>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
        {/* Post content */}
        <div className="card">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-sm shrink-0 overflow-hidden">
              {post.user.profilePhoto
                ? <img src={post.user.profilePhoto} alt={post.user.fullName} className="w-full h-full object-cover" />
                : getInitials(post.user.fullName)}
            </div>
            <div className="flex-1">
              <p className="text-gray-800 whitespace-pre-wrap">{post.content}</p>
              <div className="flex items-center gap-4 mt-4 text-sm text-gray-500">
                <span className="flex items-center gap-1"><ThumbsUp className="w-4 h-4" /> {post.likes}</span>
                <span className="flex items-center gap-1"><MessageSquare className="w-4 h-4" /> {post.comments.length} comments</span>
              </div>
            </div>
          </div>
        </div>

        {/* Comments */}
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-primary-600" />
            Comments ({post.comments.length})
          </h3>

          <div className="space-y-4 mb-6">
            {post.comments.length === 0 ? (
              <p className="text-gray-400 text-sm text-center py-4">No comments yet. Be the first to reply!</p>
            ) : (
              post.comments.map((c) => (
                <div key={c.id} className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-gray-600 text-xs font-bold shrink-0 overflow-hidden">
                    {c.user.profilePhoto
                      ? <img src={c.user.profilePhoto} alt={c.user.fullName} className="w-full h-full object-cover" />
                      : getInitials(c.user.fullName)}
                  </div>
                  <div className="flex-1 bg-gray-50 rounded-lg p-3">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-medium text-sm text-gray-900">{c.user.fullName}</span>
                      <span className="text-xs text-gray-400">{formatDate(c.createdAt)}</span>
                    </div>
                    <p className="text-sm text-gray-700 whitespace-pre-wrap">{c.content}</p>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Add comment */}
          <div className="border-t pt-4">
            <h4 className="text-sm font-medium text-gray-700 mb-2">Add a Comment</h4>
            {commentError && <p className="text-sm text-red-600 mb-2">{commentError}</p>}
            <div className="flex gap-2">
              <textarea
                className="input-field flex-1"
                rows={2}
                placeholder="Write your reply..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
              <button
                onClick={submitComment}
                disabled={submitting || !comment.trim()}
                className="btn-primary flex items-center gap-1 self-end"
              >
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                Post
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState, useEffect } from "react";
import { Megaphone } from "lucide-react";
import { cn, truncate, formatDate } from "@/lib/utils";

interface Post {
  id: string;
  title: string;
  content: string;
  category: string;
  imageUrl: string | null;
  createdAt: string;
}

const categoryBadge: Record<string, string> = {
  ANNOUNCEMENT: "bg-blue-100 text-blue-700",
  VACANCY: "bg-green-100 text-green-700",
  NEWS: "bg-purple-100 text-purple-700",
  EVENT: "bg-amber-100 text-amber-700",
};

const categoryLabel: Record<string, string> = {
  ANNOUNCEMENT: "Announcement",
  VACANCY: "Vacancy",
  NEWS: "News",
  EVENT: "Event / Rally",
};

export default function LatestOpportunities() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/posts")
      .then((r) => r.json())
      .then((data) => setPosts(data.posts || []))
      .catch(() => setPosts([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="card animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-20 mb-3" />
            <div className="h-5 bg-gray-200 rounded w-3/4 mb-2" />
            <div className="h-4 bg-gray-200 rounded w-full mb-1" />
            <div className="h-4 bg-gray-200 rounded w-2/3" />
          </div>
        ))}
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        <Megaphone className="w-12 h-12 text-gray-300 mx-auto mb-3" />
        <p className="font-medium">No announcements yet</p>
        <p className="text-sm mt-1">Check back soon for updates from AJIRA SOTIK.</p>
      </div>
    );
  }

  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {posts.map((post) => (
        <div key={post.id} className="card flex flex-col overflow-hidden p-0">
          {post.imageUrl && (
            <img
              src={post.imageUrl}
              alt={post.title}
              className="w-full h-48 object-cover"
            />
          )}
          <div className="p-5 flex flex-col flex-1">
            <div className="mb-2">
              <span className={cn("inline-block rounded-full px-3 py-1 text-xs font-medium", categoryBadge[post.category] || "bg-gray-100 text-gray-700")}>
                {categoryLabel[post.category] || post.category}
              </span>
            </div>
            <h4 className="mb-2 font-bold text-gray-900 text-base">{post.title}</h4>
            <p className="text-sm text-gray-600 line-clamp-3 flex-1">{truncate(post.content, 160)}</p>
            <p className="mt-3 text-xs text-gray-400">{formatDate(post.createdAt)}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

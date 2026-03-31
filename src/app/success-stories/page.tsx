"use client";

import { useState, useEffect } from "react";
import { Star, MapPin, Quote } from "lucide-react";
import { getInitials, formatDate } from "@/lib/utils";

interface Story {
  id: string;
  name: string;
  title: string;
  story: string;
  photoUrl: string | null;
  createdAt: string;
  user: { fullName: string; ward: string; profilePhoto: string | null } | null;
}

export default function SuccessStoriesPage() {
  const [stories, setStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/success-stories")
      .then((r) => r.json())
      .then((data) => setStories(data.stories || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-primary-600 to-emerald-700 text-white py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <Star className="w-16 h-16 mx-auto mb-4 opacity-80" />
          <h1 className="text-3xl md:text-4xl font-bold mb-3">Success Stories</h1>
          <p className="text-primary-100 text-lg">
            Real stories of Sotik youth who found opportunities through AJIRA SOTIK
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-12">
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full mx-auto" />
          </div>
        ) : stories.length === 0 ? (
          <div className="text-center py-16">
            <Star className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-600">Success stories coming soon</h3>
            <p className="text-gray-400 mt-2 max-w-md mx-auto">
              As youth find jobs and opportunities through AJIRA SOTIK, their stories will be featured here to inspire others.
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {stories.map((story) => (
              <div key={story.id} className="card">
                <Quote className="w-8 h-8 text-primary-200 mb-4" />
                <h3 className="text-xl font-bold text-gray-900 mb-2">{story.title}</h3>
                <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{story.story}</p>
                <div className="flex items-center gap-3 mt-6 pt-4 border-t">
                  <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center text-primary-700 font-bold">
                    {getInitials(story.name)}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{story.name}</p>
                    {story.user && (
                      <p className="text-sm text-gray-500 flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {story.user.ward}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

"use client";

import { useState, useEffect } from "react";
import { Trophy, Medal, Star, TrendingUp } from "lucide-react";
import { getInitials } from "@/lib/utils";

interface LeaderEntry {
  id: string;
  fullName: string;
  ward: string;
  points: number;
  courseStudied: string;
}

export default function LeaderboardPage() {
  const [users, setUsers] = useState<LeaderEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/leaderboard")
      .then((r) => r.json())
      .then((data) => setUsers(data.users || []))
      .finally(() => setLoading(false));
  }, []);

  const getRankStyle = (i: number) => {
    if (i === 0) return "bg-amber-100 text-amber-700 border-amber-300";
    if (i === 1) return "bg-gray-100 text-gray-600 border-gray-300";
    if (i === 2) return "bg-orange-100 text-orange-700 border-orange-300";
    return "bg-white text-gray-600 border-gray-200";
  };

  const getRankIcon = (i: number) => {
    if (i === 0) return <Trophy className="w-6 h-6 text-amber-500" />;
    if (i === 1) return <Medal className="w-6 h-6 text-gray-400" />;
    if (i === 2) return <Medal className="w-6 h-6 text-orange-400" />;
    return <span className="text-lg font-bold text-gray-400">#{i + 1}</span>;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-amber-500 to-yellow-600 text-white py-12 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <Trophy className="w-16 h-16 mx-auto mb-4 opacity-80" />
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Opportunity Leaderboard</h1>
          <p className="text-amber-100 text-lg">Top youth based on platform engagement</p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="bg-amber-50 text-amber-700 px-4 py-3 rounded-lg mb-6 text-sm">
          <Star className="w-4 h-4 inline mr-2" />
          Earn points: Complete profile (+10), Apply for jobs (+5), Forum posts (+3), Submit startup idea (+10)
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin w-8 h-8 border-4 border-amber-600 border-t-transparent rounded-full mx-auto" />
          </div>
        ) : users.length === 0 ? (
          <div className="text-center py-16">
            <TrendingUp className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-600">No rankings yet</h3>
            <p className="text-gray-400 mt-2">Register and start earning points!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {users.map((user, i) => (
              <div key={user.id} className={`flex items-center gap-4 p-4 rounded-xl border-2 ${getRankStyle(i)}`}>
                <div className="w-10 flex justify-center">{getRankIcon(i)}</div>
                <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center text-primary-700 font-bold text-sm">
                  {getInitials(user.fullName)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 truncate">{user.fullName}</p>
                  <p className="text-xs text-gray-500">{user.ward} · {user.courseStudied}</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-primary-600">{user.points}</p>
                  <p className="text-xs text-gray-500">points</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

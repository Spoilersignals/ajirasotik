"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Mail, Phone, MapPin, GraduationCap, Briefcase, Award, Star, Loader2, ArrowLeft, Check } from "lucide-react";
import Link from "next/link";
import { formatDate, getInitials } from "@/lib/utils";

interface PublicProfile {
  id: string;
  fullName: string;
  ward: string;
  location: string;
  profession: string;
  educationLevel: string;
  courseStudied: string;
  skills: string;
  bio: string | null;
  workExperience: string | null;
  profilePhoto: string | null;
  isVerified: boolean;
  points: number;
  createdAt: string;
  qualifications: { id: string; title: string; institution: string; year: string | null; status: string }[];
  badges: { id: string; name: string; type: string }[];
}

export default function PublicProfilePage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [profile, setProfile] = useState<PublicProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/profile/${id}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error) router.push("/");
        else setProfile(data.profile);
      })
      .finally(() => setLoading(false));
  }, [id, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
      </div>
    );
  }

  if (!profile) return null;

  const verifiedQuals = profile.qualifications.filter((q) => q.status === "VERIFIED");
  const skills = profile.skills.split(",").filter(Boolean).map((s) => s.trim());

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-primary-600 to-primary-800 text-white py-10 px-4">
        <div className="max-w-3xl mx-auto">
          <Link href="/" className="flex items-center gap-2 text-primary-200 hover:text-white text-sm mb-6">
            <ArrowLeft className="w-4 h-4" /> Back
          </Link>
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 rounded-full bg-white/20 flex items-center justify-center text-2xl font-bold overflow-hidden shrink-0">
              {profile.profilePhoto
                ? <img src={profile.profilePhoto} alt={profile.fullName} className="w-full h-full object-cover" />
                : getInitials(profile.fullName)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold">{profile.fullName}</h1>
                {profile.isVerified && (
                  <span className="flex items-center gap-1 text-xs bg-green-400/20 text-green-300 px-2 py-0.5 rounded-full">
                    <Check className="w-3 h-3" /> Verified
                  </span>
                )}
              </div>
              <p className="text-primary-200 mt-1">{profile.profession || "Youth Member"}</p>
              <div className="flex flex-wrap gap-3 mt-2 text-sm text-primary-100">
                <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {profile.ward}</span>
                <span className="flex items-center gap-1"><Star className="w-3.5 h-3.5" /> {profile.points} points</span>
                <span>Member since {formatDate(profile.createdAt)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
        {profile.bio && (
          <div className="card">
            <h2 className="font-semibold text-gray-900 mb-2">About</h2>
            <p className="text-gray-700">{profile.bio}</p>
          </div>
        )}

        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-primary-600" /> Education
          </h2>
          <p className="text-gray-700">{profile.educationLevel}</p>
          {profile.courseStudied && <p className="text-gray-500 text-sm mt-1">{profile.courseStudied}</p>}
        </div>

        {skills.length > 0 && (
          <div className="card">
            <h2 className="font-semibold text-gray-900 mb-3">Skills</h2>
            <div className="flex flex-wrap gap-2">
              {skills.map((s) => (
                <span key={s} className="bg-primary-50 text-primary-700 px-3 py-1 rounded-full text-sm">{s}</span>
              ))}
            </div>
          </div>
        )}

        {profile.workExperience && (
          <div className="card">
            <h2 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-primary-600" /> Work Experience
            </h2>
            <p className="text-gray-700 whitespace-pre-wrap">{profile.workExperience}</p>
          </div>
        )}

        {verifiedQuals.length > 0 && (
          <div className="card">
            <h2 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <Award className="w-5 h-5 text-primary-600" /> Qualifications
            </h2>
            <div className="space-y-2">
              {verifiedQuals.map((q) => (
                <div key={q.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <Check className="w-4 h-4 text-green-600 shrink-0" />
                  <div>
                    <p className="font-medium text-gray-900 text-sm">{q.title}</p>
                    <p className="text-xs text-gray-500">{q.institution}{q.year ? ` · ${q.year}` : ""}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {profile.badges.length > 0 && (
          <div className="card">
            <h2 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <Star className="w-5 h-5 text-amber-500" /> Badges
            </h2>
            <div className="flex flex-wrap gap-3">
              {profile.badges.map((b) => (
                <div key={b.id} className="flex items-center gap-2 bg-amber-50 text-amber-700 px-3 py-2 rounded-lg text-sm font-medium">
                  <Star className="w-4 h-4" /> {b.name}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

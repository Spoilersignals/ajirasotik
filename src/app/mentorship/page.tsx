"use client";

import { useState, useEffect } from "react";
import { Users, Mail, Calendar, MessageSquare, Award, Loader2, Check } from "lucide-react";
import { getInitials } from "@/lib/utils";

interface Mentor {
  id: string;
  fullName: string;
  profession: string;
  expertise: string;
  bio: string;
  profilePhoto: string | null;
  isAvailable: boolean;
}

export default function MentorshipPage() {
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [loading, setLoading] = useState(true);
  const [bookingMentor, setBookingMentor] = useState<string | null>(null);
  const [bookingDate, setBookingDate] = useState("");
  const [bookingMessage, setBookingMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [booked, setBooked] = useState(false);

  useEffect(() => {
    fetch("/api/mentors")
      .then((r) => r.json())
      .then((data) => setMentors(data.mentors || []))
      .finally(() => setLoading(false));
  }, []);

  const handleBook = async () => {
    if (!bookingMentor || !bookingDate) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/mentors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mentorId: bookingMentor, date: bookingDate, message: bookingMessage }),
      });
      if (res.ok) {
        setBooked(true);
        setTimeout(() => {
          setBookingMentor(null);
          setBooked(false);
          setBookingDate("");
          setBookingMessage("");
        }, 3000);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-teal-600 to-cyan-700 text-white py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Mentorship Network</h1>
          <p className="text-teal-100 text-lg">Connect with experienced professionals who can guide your career</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin w-8 h-8 border-4 border-teal-600 border-t-transparent rounded-full mx-auto" />
          </div>
        ) : mentors.length === 0 ? (
          <div className="text-center py-16">
            <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-600">Mentorship program coming soon</h3>
            <p className="text-gray-400 mt-2">We&apos;re connecting with professionals to mentor Sotik youth.</p>
            <p className="text-gray-400 mt-1">Interested in being a mentor? Contact us at ajirasotik@gmail.com</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {mentors.map((mentor) => (
              <div key={mentor.id} className="card">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center text-teal-700 font-bold text-xl">
                    {getInitials(mentor.fullName)}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">{mentor.fullName}</h3>
                    <p className="text-sm text-gray-500">{mentor.profession}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-sm text-primary-600 mb-2">
                  <Award className="w-4 h-4" /> {mentor.expertise}
                </div>
                <p className="text-sm text-gray-600 line-clamp-3">{mentor.bio}</p>

                {bookingMentor === mentor.id ? (
                  booked ? (
                    <div className="mt-4 p-3 bg-green-50 text-green-700 rounded-lg flex items-center gap-2 text-sm">
                      <Check className="w-4 h-4" /> Session booked successfully!
                    </div>
                  ) : (
                    <div className="mt-4 space-y-3">
                      <input type="date" className="input-field" value={bookingDate} onChange={(e) => setBookingDate(e.target.value)} />
                      <textarea className="input-field" rows={2} placeholder="Message to mentor (optional)" value={bookingMessage} onChange={(e) => setBookingMessage(e.target.value)} />
                      <div className="flex gap-2">
                        <button onClick={handleBook} disabled={submitting} className="btn-primary text-sm flex items-center gap-1">
                          {submitting ? <Loader2 className="w-3 h-3 animate-spin" /> : <Calendar className="w-3 h-3" />}
                          {submitting ? "Booking..." : "Confirm"}
                        </button>
                        <button onClick={() => setBookingMentor(null)} className="text-sm text-gray-500 hover:text-gray-700">Cancel</button>
                      </div>
                    </div>
                  )
                ) : (
                  <button onClick={() => setBookingMentor(mentor.id)} className="btn-outline w-full mt-4 text-sm flex items-center justify-center gap-2">
                    <Calendar className="w-4 h-4" /> Book Session
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Award, GraduationCap, Mail, Phone, MapPin, LogOut, Clock,
  Plus, Trash2, FileText, ChevronDown, ChevronUp, Loader2,
  Briefcase, Check, User, Edit3,
} from "lucide-react";
import { getInitials, formatDate, WARDS, EDUCATION_LEVELS } from "@/lib/utils";

const PROFESSIONS = [
  "Teacher", "Nurse", "Doctor", "Engineer", "Farmer", "Driver",
  "Mechanic", "Electrician", "Plumber", "Carpenter", "Mason",
  "Tailor", "Chef/Cook", "Accountant", "Lawyer", "Social Worker",
  "IT Professional", "Business Person", "Student", "Other",
];

interface Qualification {
  id: string;
  title: string;
  institution: string;
  year: string | null;
  fileUrl: string | null;
  fileType: string | null;
  createdAt: string;
}

interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  gender: string;
  age: number;
  ward: string;
  location: string;
  profession: string;
  educationLevel: string;
  courseStudied: string;
  skills: string;
  bio: string | null;
  workExperience: string | null;
  profilePhoto: string | null;
  cvUrl: string | null;
  isVerified: boolean;
  role: string;
  createdAt: string;
  qualifications: Qualification[];
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [editOpen, setEditOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [addingQual, setAddingQual] = useState(false);
  const [qualForm, setQualForm] = useState({ title: "", institution: "", year: "", fileData: "", fileType: "" });
  const [editForm, setEditForm] = useState<Record<string, any>>({});

  useEffect(() => {
    fetch("/api/user/profile")
      .then((r) => r.json())
      .then((data) => {
        if (data.error) { router.push("/auth/login"); return; }
        setUser(data.user);
        setEditForm({
          fullName: data.user.fullName, phone: data.user.phone,
          gender: data.user.gender, age: data.user.age,
          ward: data.user.ward, location: data.user.location,
          profession: data.user.profession, educationLevel: data.user.educationLevel,
          courseStudied: data.user.courseStudied, skills: data.user.skills,
          bio: data.user.bio || "", workExperience: data.user.workExperience || "",
        });
      })
      .catch(() => router.push("/auth/login"))
      .finally(() => setLoading(false));
  }, [router]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { setMsg("File must be under 5MB"); return; }
    const reader = new FileReader();
    reader.onload = () => {
      setQualForm((prev) => ({ ...prev, fileData: reader.result as string, fileType: file.type }));
    };
    reader.readAsDataURL(file);
  };

  const addQualification = async () => {
    if (!qualForm.title || !qualForm.institution) { setMsg("Title and institution required"); return; }
    setAddingQual(true);
    try {
      const res = await fetch("/api/user/qualifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(qualForm),
      });
      if (res.ok) {
        const data = await res.json();
        setUser((prev) => prev ? { ...prev, qualifications: [data.qualification, ...prev.qualifications] } : prev);
        setQualForm({ title: "", institution: "", year: "", fileData: "", fileType: "" });
        setMsg("Qualification added!");
      }
    } catch { setMsg("Failed to add"); }
    setAddingQual(false);
  };

  const deleteQualification = async (id: string) => {
    await fetch(`/api/user/qualifications/${id}`, { method: "DELETE" });
    setUser((prev) => prev ? { ...prev, qualifications: prev.qualifications.filter((q) => q.id !== id) } : prev);
  };

  const saveProfile = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      });
      if (res.ok) {
        const data = await res.json();
        setUser((prev) => prev ? { ...prev, ...data.user } : prev);
        setMsg("Profile updated!");
        setEditOpen(false);
      }
    } catch { setMsg("Failed to update"); }
    setSaving(false);
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-primary-600 to-primary-800 text-white py-8 px-4">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-start md:items-center gap-6">
          <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center text-2xl font-bold">
            {getInitials(user.fullName)}
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold">{user.fullName}</h1>
            <div className="flex flex-wrap gap-3 text-primary-100 text-sm mt-1">
              <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {user.ward}</span>
              <span className="flex items-center gap-1"><Briefcase className="w-3.5 h-3.5" /> {user.profession || "No profession set"}</span>
              <span className="flex items-center gap-1"><GraduationCap className="w-3.5 h-3.5" /> {user.educationLevel}</span>
            </div>
          </div>
          <button onClick={handleLogout} className="flex items-center gap-2 text-primary-200 hover:text-white text-sm">
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {msg && (
          <div className="bg-primary-50 text-primary-700 px-4 py-3 rounded-lg mb-4 text-sm flex justify-between">
            <span>{msg}</span>
            <button onClick={() => setMsg("")} className="font-bold">×</button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {/* Qualifications */}
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Award className="w-5 h-5 text-primary-600" /> My Qualifications & Certifications
              </h2>

              <div className="bg-gray-50 rounded-lg p-4 mb-4">
                <h3 className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
                  <Plus className="w-4 h-4" /> Add Qualification
                </h3>
                <div className="space-y-3">
                  <input className="input-field" placeholder="Qualification title (e.g., BSc Computer Science)" value={qualForm.title} onChange={(e) => setQualForm((p) => ({ ...p, title: e.target.value }))} />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input className="input-field" placeholder="Institution" value={qualForm.institution} onChange={(e) => setQualForm((p) => ({ ...p, institution: e.target.value }))} />
                    <input className="input-field" placeholder="Year (e.g., 2024)" value={qualForm.year} onChange={(e) => setQualForm((p) => ({ ...p, year: e.target.value }))} />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">Upload certificate/document (optional, max 5MB)</label>
                    <input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={handleFileUpload} className="text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100" />
                    {qualForm.fileData && <p className="text-xs text-green-600 mt-1">✓ File attached</p>}
                  </div>
                  <button onClick={addQualification} disabled={addingQual} className="btn-primary flex items-center gap-2 text-sm">
                    {addingQual ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                    Add Qualification
                  </button>
                </div>
              </div>

              {user.qualifications.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Award className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                  <p>No qualifications added yet</p>
                  <p className="text-sm">Add your certificates, diplomas, and other qualifications above</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {user.qualifications.map((q) => (
                    <div key={q.id} className="flex items-start justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium text-gray-900">{q.title}</p>
                        <p className="text-sm text-gray-500">{q.institution}{q.year ? ` · ${q.year}` : ""}</p>
                        {q.fileUrl && (
                          <a href={q.fileUrl} target="_blank" rel="noopener noreferrer" className="text-primary-600 text-xs hover:underline flex items-center gap-1 mt-1">
                            <FileText className="w-3 h-3" /> View Document
                          </a>
                        )}
                      </div>
                      <button onClick={() => deleteQualification(q.id)} className="text-red-500 hover:text-red-700 p-1">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Edit Profile */}
            <div className="card">
              <button onClick={() => setEditOpen(!editOpen)} className="w-full flex items-center justify-between text-lg font-semibold text-gray-900">
                <span className="flex items-center gap-2"><Edit3 className="w-5 h-5 text-primary-600" /> Edit Profile</span>
                {editOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
              </button>
              {editOpen && (
                <div className="mt-4 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                      <input className="input-field" value={editForm.fullName} onChange={(e) => setEditForm((p) => ({ ...p, fullName: e.target.value }))} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                      <input className="input-field" value={editForm.phone} onChange={(e) => setEditForm((p) => ({ ...p, phone: e.target.value }))} />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
                      <select className="input-field" value={editForm.gender} onChange={(e) => setEditForm((p) => ({ ...p, gender: e.target.value }))}>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Age</label>
                      <input type="number" className="input-field" value={editForm.age} onChange={(e) => setEditForm((p) => ({ ...p, age: parseInt(e.target.value) || 0 }))} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Ward</label>
                      <select className="input-field" value={editForm.ward} onChange={(e) => setEditForm((p) => ({ ...p, ward: e.target.value }))}>
                        {WARDS.map((w) => <option key={w} value={w}>{w}</option>)}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                    <input className="input-field" value={editForm.location} onChange={(e) => setEditForm((p) => ({ ...p, location: e.target.value }))} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Profession</label>
                    <select className="input-field" value={editForm.profession} onChange={(e) => setEditForm((p) => ({ ...p, profession: e.target.value }))}>
                      <option value="">Select Profession</option>
                      {PROFESSIONS.map((p) => <option key={p} value={p}>{p}</option>)}
                    </select>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Education Level</label>
                      <select className="input-field" value={editForm.educationLevel} onChange={(e) => setEditForm((p) => ({ ...p, educationLevel: e.target.value }))}>
                        {EDUCATION_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Course Studied</label>
                      <input className="input-field" value={editForm.courseStudied} onChange={(e) => setEditForm((p) => ({ ...p, courseStudied: e.target.value }))} />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Skills (comma separated)</label>
                    <input className="input-field" value={editForm.skills} onChange={(e) => setEditForm((p) => ({ ...p, skills: e.target.value }))} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Work Experience</label>
                    <textarea className="input-field" rows={3} value={editForm.workExperience} onChange={(e) => setEditForm((p) => ({ ...p, workExperience: e.target.value }))} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
                    <textarea className="input-field" rows={3} value={editForm.bio} onChange={(e) => setEditForm((p) => ({ ...p, bio: e.target.value }))} />
                  </div>
                  <button onClick={saveProfile} disabled={saving} className="btn-primary flex items-center gap-2">
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                    Save Changes
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <div className="card">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <User className="w-4 h-4" /> Profile Summary
              </h3>
              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-2 text-gray-600"><Mail className="w-4 h-4" /> {user.email}</div>
                <div className="flex items-center gap-2 text-gray-600"><Phone className="w-4 h-4" /> {user.phone}</div>
                <div className="flex items-center gap-2 text-gray-600"><MapPin className="w-4 h-4" /> {user.location}, {user.ward}</div>
                <div className="flex items-center gap-2 text-gray-600"><GraduationCap className="w-4 h-4" /> {user.educationLevel} - {user.courseStudied}</div>
                <div className="flex items-center gap-2 text-gray-600"><Briefcase className="w-4 h-4" /> {user.profession || "Not set"}</div>
              </div>
              <div className="mt-4 pt-3 border-t">
                <p className="text-xs text-gray-500 font-medium mb-2">Skills</p>
                <div className="flex flex-wrap gap-1.5">
                  {user.skills.split(",").filter(Boolean).map((skill) => (
                    <span key={skill} className="bg-primary-50 text-primary-700 text-xs px-2 py-0.5 rounded">{skill.trim()}</span>
                  ))}
                </div>
              </div>
              <div className="mt-4 pt-3 border-t">
                <p className="text-xs text-gray-500 font-medium mb-2">Qualifications</p>
                <p className="text-2xl font-bold text-primary-600">{user.qualifications.length}</p>
              </div>
            </div>

            <div className="card">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Clock className="w-4 h-4" />
                <span>Member since {formatDate(user.createdAt)}</span>
              </div>
              {user.isVerified && (
                <div className="flex items-center gap-2 text-sm text-green-600 mt-2">
                  <Check className="w-4 h-4" />
                  <span>Verified Member</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

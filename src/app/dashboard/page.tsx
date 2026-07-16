"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Award, GraduationCap, Mail, Phone, MapPin, LogOut, Clock,
  Plus, Trash2, FileText, ChevronDown, ChevronUp, Loader2,
  Briefcase, Check, User, Edit3, Bell, Megaphone, BookmarkCheck, ClipboardList, Star,
} from "lucide-react";
import { getInitials, formatDate, truncate, WARDS, EDUCATION_LEVELS, filterEnglishInput } from "@/lib/utils";
import FileUpload from "@/components/FileUpload";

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
  status: string;
  reviewNote: string | null;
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
  points: number;
  role: string;
  createdAt: string;
  qualifications: Qualification[];
}

interface UserNotification {
  id: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
}

interface AdminPost {
  id: string;
  title: string;
  content: string;
  category: string;
  imageUrl: string | null;
  createdAt: string;
}

interface JobApplication {
  id: string;
  status: string;
  createdAt: string;
  coverLetter: string | null;
  job: {
    id: string;
    title: string;
    type: string;
    location: string;
    ward: string;
    employer: { companyName: string };
  };
}

interface SavedOpportunity {
  id: string;
  opportunityId: string;
  opportunityType: string;
  createdAt: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [editOpen, setEditOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [addingQual, setAddingQual] = useState(false);
  const [qualForm, setQualForm] = useState({ title: "", institution: "", year: "", fileData: "", fileType: "", fileName: "" });
  const [editForm, setEditForm] = useState<Record<string, any>>({});
  const [photoName, setPhotoName] = useState("");
  const [notifications, setNotifications] = useState<UserNotification[]>([]);
  const [announcements, setAnnouncements] = useState<AdminPost[]>([]);
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [savedOpportunities, setSavedOpportunities] = useState<SavedOpportunity[]>([]);
  const [activeTab, setActiveTab] = useState<"profile" | "applications" | "saved">("profile");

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
          profilePhoto: data.user.profilePhoto || "",
        });
      })
      .catch(() => router.push("/auth/login"))
      .finally(() => setLoading(false));

    fetch("/api/user/notifications")
      .then((r) => r.json())
      .then((data) => setNotifications(data.notifications || []))
      .catch(() => {});

    fetch("/api/posts")
      .then((r) => r.json())
      .then((data) => setAnnouncements(data.posts || []))
      .catch(() => {});

    fetch("/api/applications")
      .then((r) => r.json())
      .then((data) => setApplications(data.applications || []))
      .catch(() => {});

    fetch("/api/user/saved")
      .then((r) => r.json())
      .then((data) => setSavedOpportunities(data.saved || []))
      .catch(() => {});
  }, [router]);

  const markNotificationRead = async (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
    await fetch(`/api/user/notifications/${id}`, { method: "PATCH" });
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
  };

  const addQualification = async () => {
    if (!qualForm.title || !qualForm.institution) { setMsg("Title and institution required"); return; }
    if (qualForm.year && !/^\d{4}(\s*-\s*\d{4})?$/.test(qualForm.year.trim())) {
      setMsg("Year must be like 2024 or a range like 2024 - 2026");
      return;
    }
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
        setQualForm({ title: "", institution: "", year: "", fileData: "", fileType: "", fileName: "" });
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
      <div className="bg-gradient-to-r from-primary-600 to-primary-800 text-white py-6 px-4">
        <div className="max-w-6xl mx-auto flex flex-row items-center gap-4">
          <div className="w-14 h-14 sm:w-20 sm:h-20 rounded-full overflow-hidden bg-white/20 flex items-center justify-center text-lg sm:text-2xl font-bold shrink-0">
            {user.profilePhoto ? (
              <img src={user.profilePhoto} alt={user.fullName} className="w-full h-full object-cover" />
            ) : (
              getInitials(user.fullName)
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-lg sm:text-2xl font-bold truncate">{user.fullName}</h1>
            <div className="flex flex-wrap gap-2 sm:gap-3 text-primary-100 text-xs sm:text-sm mt-1">
              <span className="flex items-center gap-1"><MapPin className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" /> {user.ward}</span>
              <span className="flex items-center gap-1"><Briefcase className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" /> {user.profession || "No profession set"}</span>
              <span className="hidden sm:flex items-center gap-1"><GraduationCap className="w-3.5 h-3.5 shrink-0" /> {user.educationLevel}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {msg && (
          <div className="bg-primary-50 text-primary-700 px-4 py-3 rounded-lg mb-4 text-sm flex justify-between">
            <span>{msg}</span>
            <button onClick={() => setMsg("")} className="font-bold">×</button>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="flex gap-1 bg-white rounded-xl shadow-sm border p-1 mb-6 overflow-x-auto">
          {[
            { id: "profile" as const, label: "Profile & Qualifications", icon: User },
            { id: "applications" as const, label: `My Applications (${applications.length})`, icon: ClipboardList },
            { id: "saved" as const, label: `Saved (${savedOpportunities.length})`, icon: BookmarkCheck },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap flex-1 justify-center ${
                activeTab === id ? "bg-primary-600 text-white" : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {label}
            </button>
          ))}
        </div>

        {/* Applications Tab */}
        {activeTab === "applications" && (
          <div className="card mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-primary-600" /> My Job Applications
            </h2>
            {applications.length === 0 ? (
              <div className="text-center py-10 text-gray-500">
                <ClipboardList className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p>No applications yet</p>
                <p className="text-sm mt-1">Browse job listings and apply to get started</p>
              </div>
            ) : (
              <div className="space-y-3">
                {applications.map((app) => (
                  <div key={app.id} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="font-semibold text-gray-900 truncate">{app.job.title}</h3>
                        <p className="text-sm text-gray-500">{app.job.employer.companyName}</p>
                        <p className="text-xs text-gray-400 mt-1">{app.job.location}, {app.job.ward} · {app.job.type}</p>
                      </div>
                      <span className={`shrink-0 text-xs px-2.5 py-1 rounded-full font-medium ${
                        app.status === "APPROVED" ? "bg-green-100 text-green-700" :
                        app.status === "REJECTED" ? "bg-red-100 text-red-700" :
                        "bg-amber-100 text-amber-700"
                      }`}>
                        {app.status === "APPROVED" ? "Approved" : app.status === "REJECTED" ? "Rejected" : "Pending"}
                      </span>
                    </div>
                    {app.coverLetter && (
                      <p className="text-sm text-gray-600 mt-2 line-clamp-2 italic">"{app.coverLetter}"</p>
                    )}
                    <p className="text-xs text-gray-400 mt-2">Applied {formatDate(app.createdAt)}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Saved Tab */}
        {activeTab === "saved" && (
          <div className="card mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <BookmarkCheck className="w-5 h-5 text-primary-600" /> Saved Opportunities
            </h2>
            {savedOpportunities.length === 0 ? (
              <div className="text-center py-10 text-gray-500">
                <BookmarkCheck className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p>Nothing saved yet</p>
                <p className="text-sm mt-1">Bookmark jobs and trainings while browsing</p>
              </div>
            ) : (
              <div className="space-y-3">
                {savedOpportunities.map((s) => (
                  <div key={s.id} className="border rounded-lg p-4 flex items-center justify-between gap-3">
                    <div>
                      <span className="text-xs bg-primary-50 text-primary-700 px-2 py-0.5 rounded-full font-medium">{s.opportunityType}</span>
                      <p className="text-sm text-gray-500 mt-1">{formatDate(s.createdAt)}</p>
                    </div>
                    <button
                      onClick={async () => {
                        await fetch("/api/user/saved", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ opportunityId: s.opportunityId, opportunityType: s.opportunityType }),
                        });
                        setSavedOpportunities((prev) => prev.filter((x) => x.id !== s.id));
                      }}
                      className="text-red-500 hover:text-red-700 text-sm"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "profile" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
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
                    <input className="input-field" placeholder="Year (e.g., 2024 or 2024 - 2026)" value={qualForm.year} onChange={(e) => setQualForm((p) => ({ ...p, year: e.target.value.replace(/[^\d\s-]/g, "") }))} />
                  </div>
                  <p className="text-xs text-gray-500 -mt-1">
                    Your qualification is verified automatically once added.
                  </p>
                  <FileUpload
                    label="Certificate / Document (optional)"
                    helperText="PDF, JPG or PNG, up to 5MB"
                    accept=".pdf,.jpg,.jpeg,.png"
                    maxSizeMB={5}
                    value={qualForm.fileData}
                    fileName={qualForm.fileName}
                    fileType={qualForm.fileType}
                    onChange={(dataUrl, name, type) => setQualForm((p) => ({ ...p, fileData: dataUrl, fileName: name, fileType: type }))}
                    onClear={() => setQualForm((p) => ({ ...p, fileData: "", fileName: "", fileType: "" }))}
                  />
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
                    <div key={q.id} className="flex items-start justify-between gap-2 p-3 bg-gray-50 rounded-lg">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-medium text-gray-900 break-words">{q.title}</p>
                          <span className={`shrink-0 text-xs px-2 py-0.5 rounded-full font-medium ${
                            q.status === "VERIFIED" ? "bg-green-100 text-green-700" :
                            q.status === "REJECTED" ? "bg-red-100 text-red-700" :
                            "bg-amber-100 text-amber-700"
                          }`}>
                            {q.status === "VERIFIED" ? "Verified" : q.status === "REJECTED" ? "Rejected" : "Pending Review"}
                          </span>
                        </div>
                        <p className="text-sm text-gray-500">{q.institution}{q.year ? ` · ${q.year}` : ""}</p>
                        {q.status === "REJECTED" && q.reviewNote && (
                          <p className="text-xs text-red-600 mt-1">Reason: {q.reviewNote}</p>
                        )}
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

            {/* Announcements & Posts */}
            {announcements.length > 0 && (
              <div className="card">
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Megaphone className="w-5 h-5 text-primary-600" /> Latest Announcements & Posts
                </h2>
                <div className="space-y-4">
                  {announcements.map((post) => (
                    <div key={post.id} className="border rounded-lg overflow-hidden">
                      {post.imageUrl && (
                        <img src={post.imageUrl} alt={post.title} className="w-full h-44 object-cover" />
                      )}
                      <div className="p-3 sm:p-4">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                            post.category === "ANNOUNCEMENT" ? "bg-blue-100 text-blue-700" :
                            post.category === "NEWS" ? "bg-purple-100 text-purple-700" :
                            post.category === "EVENT" ? "bg-amber-100 text-amber-700" :
                            "bg-green-100 text-green-700"
                          }`}>
                            {post.category === "ANNOUNCEMENT" ? "Announcement" : post.category === "NEWS" ? "News" : post.category === "EVENT" ? "Event / Rally" : post.category}
                          </span>
                          <span className="text-xs text-gray-400">{formatDate(post.createdAt)}</span>
                        </div>
                        <h3 className="font-semibold text-gray-900 mb-1">{post.title}</h3>
                        <p className="text-sm text-gray-600">{truncate(post.content, 200)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Edit Profile */}
            <div className="card">
              <button onClick={() => setEditOpen(!editOpen)} className="w-full flex items-center justify-between text-lg font-semibold text-gray-900">
                <span className="flex items-center gap-2"><Edit3 className="w-5 h-5 text-primary-600" /> Edit Profile</span>
                {editOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
              </button>
              {editOpen && (
                <div className="mt-4 space-y-4">
                  <FileUpload
                    label="Profile Photo"
                    helperText="JPG or PNG, up to 2MB"
                    accept=".jpg,.jpeg,.png"
                    maxSizeMB={2}
                    round
                    value={editForm.profilePhoto}
                    fileName={photoName || "Profile photo"}
                    fileType="image/*"
                    onChange={(dataUrl, name) => { setEditForm((p) => ({ ...p, profilePhoto: dataUrl })); setPhotoName(name); }}
                    onClear={() => { setEditForm((p) => ({ ...p, profilePhoto: "" })); setPhotoName(""); }}
                  />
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
                    <label className="block text-sm font-medium text-gray-700 mb-1">Skills (comma separated, English only)</label>
                    <input className="input-field" value={editForm.skills} onChange={(e) => setEditForm((p) => ({ ...p, skills: filterEnglishInput(e.target.value) }))} />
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
            <a
              href="/cv-builder"
              className="card flex items-center gap-3 hover:shadow-md transition-shadow border-primary-100 bg-primary-50/50"
            >
              <div className="w-10 h-10 rounded-lg bg-primary-600 text-white flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-gray-900">CV Builder</p>
                <p className="text-xs text-gray-500">Create &amp; download a professional CV</p>
              </div>
            </a>

            <div className="card">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <Bell className="w-4 h-4" /> Messages
                {unreadCount > 0 && (
                  <span className="bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">{unreadCount}</span>
                )}
              </h3>
              {notifications.length === 0 ? (
                <p className="text-sm text-gray-400">No messages yet</p>
              ) : (
                <div className="space-y-2 max-h-72 overflow-y-auto">
                  {notifications.map((n) => (
                    <button
                      key={n.id}
                      onClick={() => !n.isRead && markNotificationRead(n.id)}
                      className={`w-full text-left p-3 rounded-lg border ${n.isRead ? "bg-white border-gray-100" : "bg-primary-50 border-primary-100"}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-medium text-sm text-gray-900">{n.title}</p>
                        {!n.isRead && <span className="w-2 h-2 rounded-full bg-primary-600 shrink-0" />}
                      </div>
                      <p className="text-sm text-gray-600 mt-0.5">{n.message}</p>
                      <p className="text-xs text-gray-400 mt-1">{formatDate(n.createdAt)}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>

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
              <div className="mt-4 pt-3 border-t">
                <p className="text-xs text-gray-500 font-medium mb-1">Points</p>
                <div className="flex items-center gap-1">
                  <Star className="w-5 h-5 text-amber-500" />
                  <p className="text-2xl font-bold text-amber-600">{user.points}</p>
                </div>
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
        )}
      </div>
    </div>
  );
}

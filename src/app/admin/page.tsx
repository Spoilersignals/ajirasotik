"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Users, Building2, Briefcase, FileText, Shield, Settings, Eye,
  CheckCircle, XCircle, Loader2, Plus, Search, LogOut, BarChart3,
  UserPlus, Lock, Mail, Key, Trash2, ChevronRight, Bell, X, Image,
} from "lucide-react";

type Tab = "overview" | "users" | "employers" | "jobs" | "posts" | "pending" | "managers" | "settings";

interface Stats {
  totalUsers: number; totalEmployers: number; totalJobs: number;
  totalApplications: number; pendingEmployers: number; pendingJobs: number;
  wardDistribution: { ward: string; count: number }[];
  skillsDistribution: { skill: string; count: number }[];
}

export default function AdminDashboard() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("overview");
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<any[]>([]);
  const [employers, setEmployers] = useState<any[]>([]);
  const [jobs, setJobs] = useState<any[]>([]);
  const [posts, setPosts] = useState<any[]>([]);
  const [pending, setPending] = useState<any[]>([]);
  const [managers, setManagers] = useState<any[]>([]);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [search, setSearch] = useState("");
  const [wardFilter, setWardFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [msg, setMsg] = useState("");
  const [totpEnabled, setTotpEnabled] = useState(false);
  const [totpSecret, setTotpSecret] = useState("");
  const [totpUri, setTotpUri] = useState("");
  const [totpCode, setTotpCode] = useState("");
  const [newPost, setNewPost] = useState({ title: "", content: "", category: "ANNOUNCEMENT", imageUrl: "" });
  const [newManager, setNewManager] = useState({ fullName: "", email: "", password: "" });
  const handlePostImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { setMsg("Image must be under 2MB"); return; }
    const reader = new FileReader();
    reader.onload = () => setNewPost(p => ({ ...p, imageUrl: reader.result as string }));
    reader.readAsDataURL(file);
  };
  const [actionLoading, setActionLoading] = useState("");

  const WARDS = ["Ndanai / Abosi", "Chemagel", "Kipsonoi", "Kapletundo", "Rongena / Manaret"];

  useEffect(() => {
    fetch("/api/admin/stats")
      .then(r => r.json())
      .then(data => { if (data.error) { router.push("/auth/login"); return; } setStats(data); })
      .catch(() => router.push("/auth/login"))
      .finally(() => setLoading(false));
  }, [router]);

  const fetchUsers = useCallback(async () => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (wardFilter) params.set("ward", wardFilter);
    const res = await fetch(`/api/admin/users?${params}`);
    const data = await res.json();
    setUsers(data.users || []);
  }, [search, wardFilter]);

  const fetchEmployers = useCallback(async () => {
    const res = await fetch(`/api/admin/employers?status=${statusFilter}`);
    const data = await res.json();
    setEmployers(data.employers || []);
  }, [statusFilter]);

  const fetchJobs = useCallback(async () => {
    const res = await fetch(`/api/admin/jobs?status=${statusFilter}`);
    const data = await res.json();
    setJobs(data.jobs || []);
  }, [statusFilter]);

  const fetchPosts = useCallback(async () => {
    const res = await fetch("/api/admin/posts");
    const data = await res.json();
    setPosts(data.posts || []);
  }, []);

  const fetchPending = useCallback(async () => {
    const res = await fetch("/api/admin/pending");
    const data = await res.json();
    setPending(data.actions || []);
  }, []);

  const fetchManagers = useCallback(async () => {
    const res = await fetch("/api/admin/managers");
    const data = await res.json();
    setManagers(data.managers || []);
  }, []);

  useEffect(() => {
    if (tab === "users") fetchUsers();
    if (tab === "employers") fetchEmployers();
    if (tab === "jobs") fetchJobs();
    if (tab === "posts") fetchPosts();
    if (tab === "pending") fetchPending();
    if (tab === "managers") fetchManagers();
  }, [tab, fetchUsers, fetchEmployers, fetchJobs, fetchPosts, fetchPending, fetchManagers]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
  };

  const approveEmployer = async (id: string, approve: boolean) => {
    setActionLoading(id);
    await fetch(`/api/admin/employers/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ isApproved: approve }) });
    fetchEmployers();
    setActionLoading("");
  };

  const approveJob = async (id: string, approve: boolean) => {
    setActionLoading(id);
    await fetch(`/api/admin/jobs/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ isApproved: approve }) });
    fetchJobs();
    if (stats) fetch("/api/admin/stats").then(r => r.json()).then(setStats);
    setActionLoading("");
  };

  const handleVerifyUser = async (id: string) => {
    setActionLoading(id);
    await fetch(`/api/admin/users/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ isVerified: true }) });
    fetchUsers();
    setSelectedUser(null);
    setActionLoading("");
  };

  const createPost = async () => {
    if (!newPost.title || !newPost.content) { setMsg("Title and content required"); return; }
    setActionLoading("post");
    const res = await fetch("/api/admin/posts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...newPost, isPublished: true, isApproved: true }) });
    if (res.ok) { setNewPost({ title: "", content: "", category: "ANNOUNCEMENT", imageUrl: "" }); fetchPosts(); setMsg("Post published!"); }
    else { const d = await res.json(); setMsg(d.error || "Failed"); }
    setActionLoading("");
  };

  const approvePost = async (id: string) => {
    setActionLoading(id);
    await fetch(`/api/admin/posts/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ isApproved: true, isPublished: true }) });
    fetchPosts();
    setActionLoading("");
  };

  const deletePost = async (id: string) => {
    setActionLoading(id);
    await fetch(`/api/admin/posts/${id}`, { method: "DELETE" });
    fetchPosts();
    setActionLoading("");
  };

  const handlePendingAction = async (id: string, status: string) => {
    setActionLoading(id);
    await fetch(`/api/admin/pending/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
    fetchPending();
    setActionLoading("");
  };

  const createManager = async () => {
    if (!newManager.fullName || !newManager.email || !newManager.password) { setMsg("All fields required"); return; }
    setActionLoading("manager");
    const res = await fetch("/api/admin/managers", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(newManager) });
    if (res.ok) { setNewManager({ fullName: "", email: "", password: "" }); fetchManagers(); setMsg("Manager created!"); }
    else { const d = await res.json(); setMsg(d.error || "Failed"); }
    setActionLoading("");
  };

  const setup2FA = async () => {
    setActionLoading("2fa");
    const res = await fetch("/api/admin/2fa/setup", { method: "POST" });
    const data = await res.json();
    if (data.secret) { setTotpSecret(data.secret); setTotpUri(data.uri); }
    setActionLoading("");
  };

  const verify2FA = async () => {
    const res = await fetch("/api/admin/2fa/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: totpCode }) });
    const data = await res.json();
    if (data.success) { setTotpEnabled(true); setMsg("2FA enabled!"); setTotpCode(""); }
    else setMsg("Invalid code");
  };

  if (loading || !stats) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary-600" /></div>;
  }

  const tabs: { id: Tab; label: string; icon: any }[] = [
    { id: "overview", label: "Overview", icon: BarChart3 },
    { id: "users", label: "Users", icon: Users },
    { id: "employers", label: "Employers", icon: Building2 },
    { id: "jobs", label: "Jobs", icon: Briefcase },
    { id: "posts", label: "Posts", icon: FileText },
    { id: "pending", label: "Pending", icon: Bell },
    { id: "managers", label: "Managers", icon: UserPlus },
    { id: "settings", label: "2FA Settings", icon: Lock },
  ];

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="bg-gray-900 text-white px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Shield className="w-6 h-6 text-primary-400" />
            <h1 className="text-lg font-bold">AJIRA SOTIK Admin</h1>
          </div>
          <button onClick={handleLogout} className="flex items-center gap-2 text-gray-400 hover:text-white text-sm">
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex gap-2 overflow-x-auto mb-6 pb-2">
          {tabs.map(t => (
            <button key={t.id} onClick={() => { setTab(t.id); setMsg(""); }}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition ${tab === t.id ? "bg-primary-600 text-white" : "bg-white text-gray-600 hover:bg-gray-50"}`}>
              <t.icon className="w-4 h-4" /> {t.label}
              {t.id === "pending" && pending.length > 0 && <span className="bg-red-500 text-white text-xs px-1.5 py-0.5 rounded-full">{pending.length}</span>}
            </button>
          ))}
        </div>

        {msg && <div className="bg-primary-50 text-primary-700 px-4 py-3 rounded-lg mb-4 text-sm flex justify-between"><span>{msg}</span><button onClick={() => setMsg("")}><X className="w-4 h-4" /></button></div>}

        {/* OVERVIEW */}
        {tab === "overview" && (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              {[
                { icon: Users, value: stats.totalUsers, label: "Registered Youth", color: "text-primary-600" },
                { icon: Building2, value: stats.totalEmployers, label: "Employers", color: "text-secondary-600" },
                { icon: Briefcase, value: stats.totalJobs, label: "Jobs Posted", color: "text-amber-600" },
                { icon: FileText, value: stats.totalApplications, label: "Applications", color: "text-purple-600" },
              ].map(s => (
                <div key={s.label} className="card">
                  <s.icon className={`w-8 h-8 ${s.color} mb-2`} />
                  <p className="text-3xl font-bold text-gray-900">{s.value}</p>
                  <p className="text-sm text-gray-500">{s.label}</p>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="card border-l-4 border-amber-500 cursor-pointer hover:shadow-lg" onClick={() => { setTab("employers"); setStatusFilter("pending"); }}>
                <h3 className="font-semibold text-gray-900 mb-2">Pending Employer Approvals</h3>
                <p className="text-3xl font-bold text-amber-600">{stats.pendingEmployers}</p>
              </div>
              <div className="card border-l-4 border-blue-500 cursor-pointer hover:shadow-lg" onClick={() => { setTab("jobs"); setStatusFilter("pending"); }}>
                <h3 className="font-semibold text-gray-900 mb-2">Pending Job Approvals</h3>
                <p className="text-3xl font-bold text-blue-600">{stats.pendingJobs}</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="card">
                <h3 className="font-semibold text-gray-900 mb-4">Youth by Ward</h3>
                <div className="space-y-3">
                  {stats.wardDistribution.map(w => (
                    <div key={w.ward} className="flex items-center gap-3">
                      <span className="text-sm text-gray-600 w-36 truncate">{w.ward}</span>
                      <div className="flex-1 bg-gray-100 rounded-full h-4"><div className="bg-primary-500 rounded-full h-4" style={{ width: `${(w.count / Math.max(...stats.wardDistribution.map(x => x.count), 1)) * 100}%` }} /></div>
                      <span className="text-sm font-medium w-8">{w.count}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="card">
                <h3 className="font-semibold text-gray-900 mb-4">Top Skills</h3>
                <div className="space-y-3">
                  {stats.skillsDistribution.slice(0, 8).map(s => (
                    <div key={s.skill} className="flex items-center gap-3">
                      <span className="text-sm text-gray-600 w-36 truncate">{s.skill}</span>
                      <div className="flex-1 bg-gray-100 rounded-full h-4"><div className="bg-secondary-500 rounded-full h-4" style={{ width: `${(s.count / Math.max(...stats.skillsDistribution.map(x => x.count), 1)) * 100}%` }} /></div>
                      <span className="text-sm font-medium w-8">{s.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}

        {/* USERS */}
        {tab === "users" && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                <input className="input-field pl-10" placeholder="Search by name, email, skills..." value={search} onChange={e => setSearch(e.target.value)} onKeyDown={e => e.key === "Enter" && fetchUsers()} />
              </div>
              <select className="input-field w-auto" value={wardFilter} onChange={e => { setWardFilter(e.target.value); }}>
                <option value="">All Wards</option>
                {WARDS.map(w => <option key={w} value={w}>{w}</option>)}
              </select>
              <button onClick={fetchUsers} className="btn-primary flex items-center gap-2"><Search className="w-4 h-4" /> Search</button>
            </div>

            <div className="card overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="border-b text-left text-gray-500">
                  <th className="pb-3 pr-4">Name</th><th className="pb-3 pr-4">Email</th><th className="pb-3 pr-4">Ward</th><th className="pb-3 pr-4">Skills</th><th className="pb-3 pr-4">Verified</th><th className="pb-3">Actions</th>
                </tr></thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id} className="border-b last:border-0 hover:bg-gray-50">
                      <td className="py-3 pr-4 font-medium">{u.fullName}</td>
                      <td className="py-3 pr-4 text-gray-600">{u.email}</td>
                      <td className="py-3 pr-4 text-gray-600">{u.ward}</td>
                      <td className="py-3 pr-4 text-gray-600 max-w-[200px] truncate">{u.skills}</td>
                      <td className="py-3 pr-4">{u.isVerified ? <CheckCircle className="w-4 h-4 text-green-500" /> : <XCircle className="w-4 h-4 text-gray-300" />}</td>
                      <td className="py-3"><button onClick={() => setSelectedUser(u)} className="text-primary-600 hover:underline flex items-center gap-1"><Eye className="w-4 h-4" /> View</button></td>
                    </tr>
                  ))}
                  {users.length === 0 && <tr><td colSpan={6} className="py-8 text-center text-gray-500">No users found</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* USER DETAIL MODAL */}
        {selectedUser && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setSelectedUser(null)}>
            <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6" onClick={e => e.stopPropagation()}>
              <div className="flex justify-between items-start mb-6">
                <h2 className="text-xl font-bold text-gray-900">{selectedUser.fullName}</h2>
                <button onClick={() => setSelectedUser(null)}><X className="w-5 h-5 text-gray-400" /></button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div><span className="text-gray-500">Email:</span> <span className="font-medium">{selectedUser.email}</span></div>
                <div><span className="text-gray-500">Phone:</span> <span className="font-medium">{selectedUser.phone}</span></div>
                <div><span className="text-gray-500">Gender:</span> <span className="font-medium">{selectedUser.gender}</span></div>
                <div><span className="text-gray-500">Age:</span> <span className="font-medium">{selectedUser.age}</span></div>
                <div><span className="text-gray-500">Ward:</span> <span className="font-medium">{selectedUser.ward}</span></div>
                <div><span className="text-gray-500">Location:</span> <span className="font-medium">{selectedUser.location}</span></div>
                <div><span className="text-gray-500">Education:</span> <span className="font-medium">{selectedUser.educationLevel}</span></div>
                <div><span className="text-gray-500">Course:</span> <span className="font-medium">{selectedUser.courseStudied}</span></div>
                <div className="sm:col-span-2"><span className="text-gray-500">Skills:</span> <span className="font-medium">{selectedUser.skills}</span></div>
                <div className="sm:col-span-2"><span className="text-gray-500">Career Interests:</span> <span className="font-medium">{selectedUser.careerInterests}</span></div>
                {selectedUser.workExperience && <div className="sm:col-span-2"><span className="text-gray-500">Experience:</span> <span className="font-medium">{selectedUser.workExperience}</span></div>}
                {selectedUser.bio && <div className="sm:col-span-2"><span className="text-gray-500">Bio:</span> <span className="font-medium">{selectedUser.bio}</span></div>}
                <div><span className="text-gray-500">Points:</span> <span className="font-medium">{selectedUser.points}</span></div>
                <div><span className="text-gray-500">Verified:</span> <span className="font-medium">{selectedUser.isVerified ? "Yes" : "No"}</span></div>
              </div>

              <div className="mt-6 pt-4 border-t">
                <h3 className="font-semibold text-gray-900 mb-3">Documents</h3>
                <div className="space-y-2">
                  <div className="flex items-center gap-3">{selectedUser.cvUrl ? <a href={selectedUser.cvUrl} className="text-primary-600 hover:underline flex items-center gap-1"><FileText className="w-4 h-4" /> View CV</a> : <span className="text-gray-400">No CV uploaded</span>}</div>
                  <div className="flex items-center gap-3">{selectedUser.certificatesUrl ? <a href={selectedUser.certificatesUrl} className="text-primary-600 hover:underline flex items-center gap-1"><FileText className="w-4 h-4" /> View Certificates</a> : <span className="text-gray-400">No certificates uploaded</span>}</div>
                  <div className="flex items-center gap-3">{selectedUser.profilePhoto ? <a href={selectedUser.profilePhoto} className="text-primary-600 hover:underline flex items-center gap-1"><Eye className="w-4 h-4" /> View Photo</a> : <span className="text-gray-400">No photo uploaded</span>}</div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t flex gap-3">
                {!selectedUser.isVerified && (
                  <button onClick={() => handleVerifyUser(selectedUser.id)} disabled={actionLoading === selectedUser.id} className="btn-primary flex items-center gap-2">
                    {actionLoading === selectedUser.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />} Verify User
                  </button>
                )}
                <button onClick={() => setSelectedUser(null)} className="btn-outline">Close</button>
              </div>
            </div>
          </div>
        )}

        {/* EMPLOYERS */}
        {tab === "employers" && (
          <div className="space-y-4">
            <div className="flex gap-2 mb-4">
              {["all", "pending", "approved"].map(s => (
                <button key={s} onClick={() => setStatusFilter(s)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium capitalize ${statusFilter === s ? "bg-primary-600 text-white" : "bg-white text-gray-600"}`}>{s}</button>
              ))}
            </div>
            <div className="card overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="border-b text-left text-gray-500">
                  <th className="pb-3 pr-4">Company</th><th className="pb-3 pr-4">Email</th><th className="pb-3 pr-4">Ward</th><th className="pb-3 pr-4">Status</th><th className="pb-3">Actions</th>
                </tr></thead>
                <tbody>
                  {employers.map(e => (
                    <tr key={e.id} className="border-b last:border-0 hover:bg-gray-50">
                      <td className="py-3 pr-4 font-medium">{e.companyName}</td>
                      <td className="py-3 pr-4 text-gray-600">{e.email}</td>
                      <td className="py-3 pr-4 text-gray-600">{e.ward}</td>
                      <td className="py-3 pr-4">{e.isApproved ? <span className="text-green-600 text-xs font-medium bg-green-50 px-2 py-1 rounded">Approved</span> : <span className="text-amber-600 text-xs font-medium bg-amber-50 px-2 py-1 rounded">Pending</span>}</td>
                      <td className="py-3 flex gap-2">
                        {!e.isApproved && <button onClick={() => approveEmployer(e.id, true)} disabled={actionLoading === e.id} className="text-green-600 hover:underline text-xs font-medium">Approve</button>}
                        {e.isApproved && <button onClick={() => approveEmployer(e.id, false)} disabled={actionLoading === e.id} className="text-red-600 hover:underline text-xs font-medium">Revoke</button>}
                      </td>
                    </tr>
                  ))}
                  {employers.length === 0 && <tr><td colSpan={5} className="py-8 text-center text-gray-500">No employers found</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* JOBS */}
        {tab === "jobs" && (
          <div className="space-y-4">
            <div className="flex gap-2 mb-4">
              {["all", "pending", "approved"].map(s => (
                <button key={s} onClick={() => setStatusFilter(s)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium capitalize ${statusFilter === s ? "bg-primary-600 text-white" : "bg-white text-gray-600"}`}>{s}</button>
              ))}
            </div>
            <div className="card overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="border-b text-left text-gray-500">
                  <th className="pb-3 pr-4">Title</th><th className="pb-3 pr-4">Type</th><th className="pb-3 pr-4">Ward</th><th className="pb-3 pr-4">Status</th><th className="pb-3">Actions</th>
                </tr></thead>
                <tbody>
                  {jobs.map(j => (
                    <tr key={j.id} className="border-b last:border-0 hover:bg-gray-50">
                      <td className="py-3 pr-4 font-medium">{j.title}</td>
                      <td className="py-3 pr-4 text-gray-600">{j.type?.replace("_", " ")}</td>
                      <td className="py-3 pr-4 text-gray-600">{j.ward}</td>
                      <td className="py-3 pr-4">{j.isApproved ? <span className="text-green-600 text-xs font-medium bg-green-50 px-2 py-1 rounded">Approved</span> : <span className="text-amber-600 text-xs font-medium bg-amber-50 px-2 py-1 rounded">Pending</span>}</td>
                      <td className="py-3 flex gap-2">
                        {!j.isApproved && <button onClick={() => approveJob(j.id, true)} disabled={actionLoading === j.id} className="text-green-600 hover:underline text-xs font-medium">Approve</button>}
                        {j.isApproved && <button onClick={() => approveJob(j.id, false)} disabled={actionLoading === j.id} className="text-red-600 hover:underline text-xs font-medium">Reject</button>}
                      </td>
                    </tr>
                  ))}
                  {jobs.length === 0 && <tr><td colSpan={5} className="py-8 text-center text-gray-500">No jobs found</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* POSTS */}
        {tab === "posts" && (
          <div className="space-y-6">
            <div className="card">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2"><Plus className="w-5 h-5" /> Create Post</h3>
              <div className="space-y-3">
                <input className="input-field" placeholder="Post title" value={newPost.title} onChange={e => setNewPost(p => ({ ...p, title: e.target.value }))} />
                <textarea className="input-field" rows={4} placeholder="Post content..." value={newPost.content} onChange={e => setNewPost(p => ({ ...p, content: e.target.value }))} />
                <select className="input-field" value={newPost.category} onChange={e => setNewPost(p => ({ ...p, category: e.target.value }))}>
                  <option value="ANNOUNCEMENT">Announcement</option>
                  <option value="VACANCY">Vacancy</option>
                  <option value="NEWS">News</option>
                </select>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    <Image className="w-4 h-4 inline mr-1" />
                    Post Image (optional)
                  </label>
                  <input type="file" accept="image/*" onChange={handlePostImage} className="input-field text-sm" />
                  {newPost.imageUrl && (
                    <div className="mt-2 relative inline-block">
                      <img src={newPost.imageUrl} alt="Preview" className="h-24 rounded-lg object-cover" />
                      <button type="button" onClick={() => setNewPost(p => ({ ...p, imageUrl: "" }))} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">×</button>
                    </div>
                  )}
                </div>
                <button onClick={createPost} disabled={actionLoading === "post"} className="btn-primary flex items-center gap-2">
                  {actionLoading === "post" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />} Publish Post
                </button>
              </div>
            </div>

            <div className="card">
              <h3 className="font-semibold text-gray-900 mb-4">All Posts</h3>
              <div className="space-y-3">
                {posts.map(p => (
                  <div key={p.id} className="border rounded-lg p-4 flex justify-between items-start">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium">{p.title}</h4>
                        <span className={`text-xs px-2 py-0.5 rounded ${p.isApproved ? "bg-green-50 text-green-600" : "bg-amber-50 text-amber-600"}`}>{p.isApproved ? "Published" : "Pending"}</span>
                        <span className="text-xs px-2 py-0.5 rounded bg-gray-100 text-gray-600">{p.category}</span>
                      </div>
                      <p className="text-sm text-gray-600 line-clamp-2">{p.content}</p>
                      <p className="text-xs text-gray-400 mt-1">by {p.admin?.fullName || "Unknown"}</p>
                    </div>
                    <div className="flex gap-2 ml-4 shrink-0">
                      {!p.isApproved && <button onClick={() => approvePost(p.id)} className="text-green-600 hover:underline text-xs">Approve</button>}
                      <button onClick={() => deletePost(p.id)} className="text-red-600 hover:underline text-xs">Delete</button>
                    </div>
                  </div>
                ))}
                {posts.length === 0 && <p className="text-gray-500 text-center py-4">No posts yet</p>}
              </div>
            </div>
          </div>
        )}

        {/* PENDING ACTIONS */}
        {tab === "pending" && (
          <div className="card">
            <h3 className="font-semibold text-gray-900 mb-4">Pending Manager Actions</h3>
            <div className="space-y-3">
              {pending.map(a => (
                <div key={a.id} className="border rounded-lg p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-medium bg-amber-50 text-amber-600 px-2 py-0.5 rounded">{a.actionType}</span>
                        <span className="text-xs text-gray-500">{a.targetType}</span>
                      </div>
                      <p className="text-sm text-gray-600">by {a.admin?.fullName || "Manager"}</p>
                      <pre className="text-xs text-gray-500 mt-2 bg-gray-50 p-2 rounded max-h-24 overflow-auto">{(() => { try { return JSON.stringify(JSON.parse(a.payload), null, 2); } catch { return a.payload; } })()}</pre>
                    </div>
                    <div className="flex gap-2 ml-4 shrink-0">
                      <button onClick={() => handlePendingAction(a.id, "APPROVED")} disabled={actionLoading === a.id} className="btn-primary text-xs px-3 py-1.5">Approve</button>
                      <button onClick={() => handlePendingAction(a.id, "REJECTED")} disabled={actionLoading === a.id} className="btn-outline text-xs px-3 py-1.5">Reject</button>
                    </div>
                  </div>
                </div>
              ))}
              {pending.length === 0 && <p className="text-gray-500 text-center py-8">No pending actions</p>}
            </div>
          </div>
        )}

        {/* MANAGERS */}
        {tab === "managers" && (
          <div className="space-y-6">
            <div className="card">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2"><UserPlus className="w-5 h-5" /> Create Manager Account</h3>
              <div className="space-y-3">
                <input className="input-field" placeholder="Full Name" value={newManager.fullName} onChange={e => setNewManager(m => ({ ...m, fullName: e.target.value }))} />
                <input className="input-field" type="email" placeholder="Email" value={newManager.email} onChange={e => setNewManager(m => ({ ...m, email: e.target.value }))} />
                <input className="input-field" type="password" placeholder="Password" value={newManager.password} onChange={e => setNewManager(m => ({ ...m, password: e.target.value }))} />
                <button onClick={createManager} disabled={actionLoading === "manager"} className="btn-primary flex items-center gap-2">
                  {actionLoading === "manager" ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />} Create Manager
                </button>
              </div>
            </div>

            <div className="card">
              <h3 className="font-semibold text-gray-900 mb-4">Manager Accounts</h3>
              <div className="space-y-3">
                {managers.map(m => (
                  <div key={m.id} className="border rounded-lg p-4 flex justify-between items-center">
                    <div>
                      <p className="font-medium">{m.fullName}</p>
                      <p className="text-sm text-gray-500">{m.email}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {m.totpEnabled && <span className="text-xs bg-green-50 text-green-600 px-2 py-1 rounded">2FA Enabled</span>}
                      <span className="text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded">Manager</span>
                    </div>
                  </div>
                ))}
                {managers.length === 0 && <p className="text-gray-500 text-center py-4">No managers created yet</p>}
              </div>
            </div>
          </div>
        )}

        {/* 2FA SETTINGS */}
        {tab === "settings" && (
          <div className="space-y-6">
            <div className="card">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2"><Key className="w-5 h-5" /> Google Authenticator</h3>
              {totpEnabled ? (
                <div className="flex items-center gap-3 text-green-600"><CheckCircle className="w-5 h-5" /> 2FA is enabled</div>
              ) : totpSecret ? (
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-gray-600 mb-2">Add this key to Google Authenticator:</p>
                    <code className="bg-gray-100 px-4 py-2 rounded text-sm font-mono block break-all">{totpSecret}</code>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-2">Or use this URI:</p>
                    <code className="bg-gray-100 px-4 py-2 rounded text-xs font-mono block break-all">{totpUri}</code>
                  </div>
                  <div className="flex gap-3">
                    <input className="input-field w-40" placeholder="6-digit code" maxLength={6} value={totpCode} onChange={e => setTotpCode(e.target.value)} />
                    <button onClick={verify2FA} className="btn-primary">Verify & Enable</button>
                  </div>
                </div>
              ) : (
                <button onClick={setup2FA} disabled={actionLoading === "2fa"} className="btn-primary flex items-center gap-2">
                  {actionLoading === "2fa" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />} Setup Google Authenticator
                </button>
              )}
            </div>

            <div className="card">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2"><Mail className="w-5 h-5" /> Email Verification</h3>
              <p className="text-sm text-gray-600 mb-3">Email verification codes will be sent to your admin email when making changes.</p>
              <p className="text-sm text-gray-500">Configure SMTP settings (SMTP_HOST, SMTP_USER, SMTP_PASS) in your environment variables. In development, codes are logged to the console.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Users, Briefcase, FileText, Shield, Eye, CheckCircle, XCircle,
  Loader2, Plus, Search, LogOut, BarChart3, UserPlus, Lock, Mail,
  Key, Trash2, ChevronRight, Bell, X, Image, MapPin, ChevronDown,
  ChevronUp, RefreshCw, TrendingUp, UserCheck, Calendar, Award,
} from "lucide-react";

type Tab = "overview" | "members" | "by-profession" | "by-ward" | "posts" | "pending" | "managers" | "settings" | "content";

interface Stats {
  totalUsers: number;
  newToday: number;
  loginsToday: number;
  wardDistribution: { ward: string; count: number }[];
  professionDistribution: { profession: string; count: number }[];
  skillsDistribution: { skill: string; count: number }[];
  dailyRegistrations: { date: string; count: number }[];
  dailyLogins: { date: string; count: number }[];
}

export default function AdminDashboard() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("overview");
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<any[]>([]);
  const [posts, setPosts] = useState<any[]>([]);
  const [pending, setPending] = useState<any[]>([]);
  const [managers, setManagers] = useState<any[]>([]);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [search, setSearch] = useState("");
  const [wardFilter, setWardFilter] = useState("");
  const [professionFilter, setProfessionFilter] = useState("");
  const [msg, setMsg] = useState("");
  const [totpEnabled, setTotpEnabled] = useState(false);
  const [totpSecret, setTotpSecret] = useState("");
  const [totpUri, setTotpUri] = useState("");
  const [totpCode, setTotpCode] = useState("");
  const [newPost, setNewPost] = useState({ title: "", content: "", category: "ANNOUNCEMENT", imageUrl: "" });
  const [newManager, setNewManager] = useState({ fullName: "", email: "", password: "" });
  const [actionLoading, setActionLoading] = useState("");
  const [messageForm, setMessageForm] = useState({ title: "", message: "" });
  const [sendingMessage, setSendingMessage] = useState(false);
  const [rejectingQual, setRejectingQual] = useState<string | null>(null);
  const [qualReviewNote, setQualReviewNote] = useState("");
  const [qualReviewLoading, setQualReviewLoading] = useState("");
  const [expandedProfession, setExpandedProfession] = useState<string | null>(null);
  const [expandedWard, setExpandedWard] = useState<string | null>(null);
  const [professionUsers, setProfessionUsers] = useState<Record<string, any[]>>({});
  const [wardUsers, setWardUsers] = useState<Record<string, any[]>>({});
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const [contentSub, setContentSub] = useState<"mentors" | "training" | "scholarships" | "stories" | "casual">("mentors");
  const [contentList, setContentList] = useState<any[]>([]);
  const [contentForm, setContentForm] = useState<Record<string, string>>({});
  const [contentLoading, setContentLoading] = useState(false);

  const WARDS = ["Ndanai / Abosi", "Chemagel", "Kipsonoi", "Kapletundo", "Rongena / Manaret"];

  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/stats");
      const data = await res.json();
      if (data.error) { router.push("/auth/login"); return; }
      setStats(data);
    } catch { router.push("/auth/login"); }
  }, [router]);

  useEffect(() => {
    fetchStats().finally(() => setLoading(false));
  }, [fetchStats]);

  // Live refresh every 30 seconds
  useEffect(() => {
    intervalRef.current = setInterval(fetchStats, 30000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [fetchStats]);

  const fetchUsers = useCallback(async () => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (wardFilter) params.set("ward", wardFilter);
    if (professionFilter) params.set("profession", professionFilter);
    const res = await fetch(`/api/admin/users?${params}`);
    const data = await res.json();
    setUsers(data.users || []);
  }, [search, wardFilter, professionFilter]);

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

  const fetchUsersByProfession = async (profession: string) => {
    if (professionUsers[profession]) return;
    const res = await fetch(`/api/admin/users?profession=${encodeURIComponent(profession)}&limit=100`);
    const data = await res.json();
    setProfessionUsers((prev) => ({ ...prev, [profession]: data.users || [] }));
  };

  const fetchUsersByWard = async (ward: string) => {
    if (wardUsers[ward]) return;
    const res = await fetch(`/api/admin/users?ward=${encodeURIComponent(ward)}&limit=100`);
    const data = await res.json();
    setWardUsers((prev) => ({ ...prev, [ward]: data.users || [] }));
  };

  useEffect(() => {
    if (tab === "members") fetchUsers();
    if (tab === "posts") fetchPosts();
    if (tab === "pending") fetchPending();
    if (tab === "managers") fetchManagers();
    if (tab === "content") fetchContent(contentSub);
  }, [tab, fetchUsers, fetchPosts, fetchPending, fetchManagers]);

  useEffect(() => {
    setMessageForm({ title: "", message: "" });
  }, [selectedUser]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
  };

  const handleVerifyUser = async (id: string) => {
    setActionLoading(id);
    await fetch(`/api/admin/users/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ isVerified: true }) });
    fetchUsers();
    setSelectedUser(null);
    setActionLoading("");
  };

  const reviewQualification = async (qualId: string, status: "VERIFIED" | "REJECTED", note?: string) => {
    setQualReviewLoading(qualId);
    try {
      const res = await fetch(`/api/admin/qualifications/${qualId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, reviewNote: note || "" }),
      });
      if (res.ok) {
        const data = await res.json();
        setSelectedUser((prev: any) => prev ? {
          ...prev,
          qualifications: prev.qualifications.map((q: any) => (q.id === qualId ? data.qualification : q)),
        } : prev);
        setRejectingQual(null);
        setQualReviewNote("");
        setMsg(status === "VERIFIED" ? "Qualification verified" : "Qualification rejected — user notified");
      } else {
        const d = await res.json();
        setMsg(d.error || "Failed to update qualification");
      }
    } catch {
      setMsg("Failed to update qualification");
    }
    setQualReviewLoading("");
  };

  const sendMessageToUser = async (id: string) => {
    if (!messageForm.title || !messageForm.message) { setMsg("Subject and message are required"); return; }
    setSendingMessage(true);
    try {
      const res = await fetch(`/api/admin/users/${id}/message`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(messageForm),
      });
      if (res.ok) {
        setMessageForm({ title: "", message: "" });
        setMsg("Message sent. The user will see it on their dashboard and by email.");
      } else {
        const d = await res.json();
        setMsg(d.error || "Failed to send message");
      }
    } catch {
      setMsg("Failed to send message");
    }
    setSendingMessage(false);
  };

  const handlePostImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { setMsg("Image must be under 2MB"); return; }
    const reader = new FileReader();
    reader.onload = () => setNewPost((p) => ({ ...p, imageUrl: reader.result as string }));
    reader.readAsDataURL(file);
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
    { id: "members", label: "Members", icon: Users },
    { id: "by-profession", label: "By Profession", icon: Briefcase },
    { id: "by-ward", label: "By Ward", icon: MapPin },
    { id: "posts", label: "Posts", icon: FileText },
    { id: "pending", label: "Pending", icon: Bell },
    { id: "content", label: "Content", icon: Award },
    { id: "managers", label: "Managers", icon: UserPlus },
    { id: "settings", label: "2FA Settings", icon: Lock },
  ];

  const CONTENT_ENDPOINTS: Record<string, string> = {
    mentors: "/api/admin/content/mentors",
    training: "/api/admin/content/training",
    scholarships: "/api/admin/content/scholarships",
    stories: "/api/admin/content/stories",
    casual: "/api/admin/content/casual",
  };

  const fetchContent = async (sub: typeof contentSub) => {
    setContentLoading(true);
    try {
      const res = await fetch(CONTENT_ENDPOINTS[sub]);
      const data = await res.json();
      setContentList(data.mentors || data.programs || data.scholarships || data.stories || data.jobs || []);
    } catch { setContentList([]); }
    setContentLoading(false);
  };

  const deleteContent = async (sub: typeof contentSub, id: string) => {
    await fetch(`${CONTENT_ENDPOINTS[sub]}/${id}`, { method: "DELETE" });
    fetchContent(sub);
  };

  // Chart helpers
  const last14Reg = stats.dailyRegistrations.slice(-14);
  const last14Login = stats.dailyLogins.slice(-14);
  const maxReg = Math.max(...last14Reg.map((d) => d.count), 1);
  const maxLogin = Math.max(...last14Login.map((d) => d.count), 1);

  const BarChart = ({ data, max, color }: { data: { date: string; count: number }[]; max: number; color: string }) => (
    <div className="flex items-end gap-1 h-40">
      {data.map((d) => (
        <div key={d.date} className="flex-1 flex flex-col items-center gap-1">
          <span className="text-xs text-gray-500 font-medium">{d.count}</span>
          <div className="w-full rounded-t" style={{ height: `${(d.count / max) * 100}%`, minHeight: d.count > 0 ? "4px" : "1px", backgroundColor: color }} />
          <span className="text-[9px] text-gray-400 -rotate-45 origin-top-left whitespace-nowrap">{d.date.slice(5)}</span>
        </div>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="bg-gray-900 text-white px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Shield className="w-6 h-6 text-primary-400" />
            <h1 className="text-lg font-bold">AJIRA SOTIK Admin</h1>
            <span className="text-xs bg-green-500/20 text-green-400 px-2 py-0.5 rounded flex items-center gap-1">
              <RefreshCw className="w-3 h-3" /> Live
            </span>
          </div>
          <button onClick={handleLogout} className="flex items-center gap-2 text-gray-400 hover:text-white text-sm">
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex gap-2 overflow-x-auto mb-6 pb-2 scrollbar-hide">
          {tabs.map((t) => (
            <button key={t.id} onClick={() => { setTab(t.id); setMsg(""); }}
              className={`flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap transition ${tab === t.id ? "bg-primary-600 text-white" : "bg-white text-gray-600 hover:bg-gray-50"}`}>
              <t.icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" /> {t.label}
            </button>
          ))}
        </div>

        {msg && <div className="bg-primary-50 text-primary-700 px-4 py-3 rounded-lg mb-4 text-sm flex justify-between"><span>{msg}</span><button onClick={() => setMsg("")}><X className="w-4 h-4" /></button></div>}

        {/* OVERVIEW */}
        {tab === "overview" && (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 mb-6 sm:mb-8">
              <div className="card">
                <Users className="w-8 h-8 text-primary-600 mb-2" />
                <p className="text-3xl font-bold text-gray-900">{stats.totalUsers}</p>
                <p className="text-sm text-gray-500">Total Members</p>
              </div>
              <div className="card">
                <TrendingUp className="w-8 h-8 text-green-600 mb-2" />
                <p className="text-3xl font-bold text-gray-900">{stats.newToday}</p>
                <p className="text-sm text-gray-500">New Today</p>
              </div>
              <div className="card">
                <UserCheck className="w-8 h-8 text-blue-600 mb-2" />
                <p className="text-3xl font-bold text-gray-900">{stats.loginsToday}</p>
                <p className="text-sm text-gray-500">Logins Today</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="card">
                <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-primary-600" /> Daily Registrations (14 days)
                </h3>
                <BarChart data={last14Reg} max={maxReg} color="#0ea5e9" />
              </div>
              <div className="card">
                <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <UserCheck className="w-5 h-5 text-secondary-600" /> Daily Logins (14 days)
                </h3>
                <BarChart data={last14Login} max={maxLogin} color="#8b5cf6" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="card">
                <h3 className="font-semibold text-gray-900 mb-4">Members by Ward</h3>
                <div className="space-y-3">
                  {stats.wardDistribution.map((w) => (
                    <div key={w.ward} className="flex items-center gap-3">
                      <span className="text-sm text-gray-600 w-36 truncate">{w.ward}</span>
                      <div className="flex-1 bg-gray-100 rounded-full h-4">
                        <div className="bg-primary-500 rounded-full h-4" style={{ width: `${(w.count / Math.max(...stats.wardDistribution.map((x) => x.count), 1)) * 100}%` }} />
                      </div>
                      <span className="text-sm font-medium w-8">{w.count}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="card">
                <h3 className="font-semibold text-gray-900 mb-4">Members by Profession</h3>
                <div className="space-y-3">
                  {stats.professionDistribution.slice(0, 10).map((p) => (
                    <div key={p.profession} className="flex items-center gap-3">
                      <span className="text-sm text-gray-600 w-36 truncate">{p.profession}</span>
                      <div className="flex-1 bg-gray-100 rounded-full h-4">
                        <div className="bg-secondary-500 rounded-full h-4" style={{ width: `${(p.count / Math.max(...stats.professionDistribution.map((x) => x.count), 1)) * 100}%` }} />
                      </div>
                      <span className="text-sm font-medium w-8">{p.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}

        {/* MEMBERS */}
        {tab === "members" && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                <input className="input-field pl-10" placeholder="Search by name, email, skills, profession..." value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === "Enter" && fetchUsers()} />
              </div>
              <select className="input-field w-auto" value={wardFilter} onChange={(e) => setWardFilter(e.target.value)}>
                <option value="">All Wards</option>
                {WARDS.map((w) => <option key={w} value={w}>{w}</option>)}
              </select>
              <select className="input-field w-auto" value={professionFilter} onChange={(e) => setProfessionFilter(e.target.value)}>
                <option value="">All Professions</option>
                {stats.professionDistribution.map((p) => <option key={p.profession} value={p.profession}>{p.profession}</option>)}
              </select>
              <button onClick={fetchUsers} className="btn-primary flex items-center gap-2"><Search className="w-4 h-4" /> Search</button>
            </div>

            <div className="card overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="border-b text-left text-gray-500">
                  <th className="pb-3 pr-4">Name</th><th className="pb-3 pr-4">Profession</th><th className="pb-3 pr-4">Ward</th><th className="pb-3 pr-4">Education</th><th className="pb-3 pr-4">Quals</th><th className="pb-3 pr-4">Verified</th><th className="pb-3">Actions</th>
                </tr></thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id} className="border-b last:border-0 hover:bg-gray-50">
                      <td className="py-3 pr-4 font-medium">{u.fullName}</td>
                      <td className="py-3 pr-4 text-gray-600">{u.profession || "-"}</td>
                      <td className="py-3 pr-4 text-gray-600">{u.ward}</td>
                      <td className="py-3 pr-4 text-gray-600">{u.educationLevel}</td>
                      <td className="py-3 pr-4 text-gray-600">{u.qualifications?.length || 0}</td>
                      <td className="py-3 pr-4">{u.isVerified ? <CheckCircle className="w-4 h-4 text-green-500" /> : <XCircle className="w-4 h-4 text-gray-300" />}</td>
                      <td className="py-3"><button onClick={() => setSelectedUser(u)} className="text-primary-600 hover:underline flex items-center gap-1"><Eye className="w-4 h-4" /> View</button></td>
                    </tr>
                  ))}
                  {users.length === 0 && <tr><td colSpan={7} className="py-8 text-center text-gray-500">No members found</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* BY PROFESSION */}
        {tab === "by-profession" && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Members Grouped by Profession</h2>
            {stats.professionDistribution.map((p) => (
              <div key={p.profession} className="card">
                <button onClick={() => {
                  const isOpen = expandedProfession === p.profession;
                  setExpandedProfession(isOpen ? null : p.profession);
                  if (!isOpen) fetchUsersByProfession(p.profession);
                }} className="w-full flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Briefcase className="w-5 h-5 text-primary-600" />
                    <span className="font-semibold text-gray-900">{p.profession}</span>
                    <span className="bg-primary-100 text-primary-700 text-xs px-2 py-0.5 rounded-full font-medium">{p.count} members</span>
                  </div>
                  {expandedProfession === p.profession ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
                </button>
                {expandedProfession === p.profession && (
                  <div className="mt-4 border-t pt-4">
                    {professionUsers[p.profession] ? (
                      <div className="space-y-2">
                        {professionUsers[p.profession].map((u: any) => (
                          <div key={u.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                            <div>
                              <span className="font-medium text-sm">{u.fullName}</span>
                              <span className="text-xs text-gray-500 ml-2">{u.ward}</span>
                              <span className="text-xs text-gray-400 ml-2">{u.email}</span>
                            </div>
                            <button onClick={() => setSelectedUser(u)} className="text-primary-600 text-xs hover:underline">View</button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="flex justify-center py-4"><Loader2 className="w-5 h-5 animate-spin text-gray-400" /></div>
                    )}
                  </div>
                )}
              </div>
            ))}
            {stats.professionDistribution.length === 0 && <p className="text-gray-500 text-center py-8">No members yet</p>}
          </div>
        )}

        {/* BY WARD */}
        {tab === "by-ward" && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Members Grouped by Ward</h2>
            {stats.wardDistribution.map((w) => (
              <div key={w.ward} className="card">
                <button onClick={() => {
                  const isOpen = expandedWard === w.ward;
                  setExpandedWard(isOpen ? null : w.ward);
                  if (!isOpen) fetchUsersByWard(w.ward);
                }} className="w-full flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <MapPin className="w-5 h-5 text-secondary-600" />
                    <span className="font-semibold text-gray-900">{w.ward}</span>
                    <span className="bg-secondary-100 text-secondary-700 text-xs px-2 py-0.5 rounded-full font-medium">{w.count} members</span>
                  </div>
                  {expandedWard === w.ward ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
                </button>
                {expandedWard === w.ward && (
                  <div className="mt-4 border-t pt-4">
                    {wardUsers[w.ward] ? (
                      <div className="space-y-2">
                        {wardUsers[w.ward].map((u: any) => (
                          <div key={u.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                            <div>
                              <span className="font-medium text-sm">{u.fullName}</span>
                              <span className="text-xs text-gray-500 ml-2">{u.profession || "—"}</span>
                              <span className="text-xs text-gray-400 ml-2">{u.email}</span>
                            </div>
                            <button onClick={() => setSelectedUser(u)} className="text-primary-600 text-xs hover:underline">View</button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="flex justify-center py-4"><Loader2 className="w-5 h-5 animate-spin text-gray-400" /></div>
                    )}
                  </div>
                )}
              </div>
            ))}
            {stats.wardDistribution.length === 0 && <p className="text-gray-500 text-center py-8">No members yet</p>}
          </div>
        )}

        {/* USER DETAIL MODAL */}
        {selectedUser && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setSelectedUser(null)}>
            <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6" onClick={(e) => e.stopPropagation()}>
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
                <div><span className="text-gray-500">Profession:</span> <span className="font-medium">{selectedUser.profession || "—"}</span></div>
                <div><span className="text-gray-500">Education:</span> <span className="font-medium">{selectedUser.educationLevel}</span></div>
                <div><span className="text-gray-500">Course:</span> <span className="font-medium">{selectedUser.courseStudied}</span></div>
                <div><span className="text-gray-500">Verified:</span> <span className="font-medium">{selectedUser.isVerified ? "Yes" : "No"}</span></div>
                <div className="sm:col-span-2"><span className="text-gray-500">Skills:</span> <span className="font-medium">{selectedUser.skills}</span></div>
                {selectedUser.workExperience && <div className="sm:col-span-2"><span className="text-gray-500">Experience:</span> <span className="font-medium">{selectedUser.workExperience}</span></div>}
                {selectedUser.bio && <div className="sm:col-span-2"><span className="text-gray-500">Bio:</span> <span className="font-medium">{selectedUser.bio}</span></div>}
              </div>

              {/* Qualifications */}
              <div className="mt-6 pt-4 border-t">
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2"><Award className="w-4 h-4" /> Qualifications ({selectedUser.qualifications?.length || 0})</h3>
                {selectedUser.qualifications?.length > 0 ? (
                  <div className="space-y-2">
                    {selectedUser.qualifications.map((q: any) => (
                      <div key={q.id} className="p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-sm">{q.title}</p>
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                            q.status === "VERIFIED" ? "bg-green-100 text-green-700" :
                            q.status === "REJECTED" ? "bg-red-100 text-red-700" :
                            "bg-amber-100 text-amber-700"
                          }`}>
                            {q.status === "VERIFIED" ? "Verified" : q.status === "REJECTED" ? "Rejected" : "Pending Review"}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500">{q.institution}{q.year ? ` · ${q.year}` : ""}</p>
                        {q.status === "REJECTED" && q.reviewNote && (
                          <p className="text-xs text-red-600 mt-1">Reason: {q.reviewNote}</p>
                        )}
                        {q.fileUrl && (
                          <a href={q.fileUrl} target="_blank" rel="noopener noreferrer" className="text-primary-600 text-xs hover:underline flex items-center gap-1 mt-1">
                            <FileText className="w-3 h-3" /> View Document — compare against the institution name above
                          </a>
                        )}

                        {rejectingQual === q.id ? (
                          <div className="mt-2 space-y-2">
                            <textarea
                              className="input-field text-sm"
                              rows={2}
                              placeholder="Reason (e.g., institution name doesn't match the uploaded certificate)"
                              value={qualReviewNote}
                              onChange={(e) => setQualReviewNote(e.target.value)}
                            />
                            <div className="flex gap-2">
                              <button
                                onClick={() => reviewQualification(q.id, "REJECTED", qualReviewNote)}
                                disabled={qualReviewLoading === q.id}
                                className="text-xs px-3 py-1.5 rounded bg-red-600 text-white hover:bg-red-700"
                              >
                                Confirm Reject
                              </button>
                              <button onClick={() => { setRejectingQual(null); setQualReviewNote(""); }} className="text-xs px-3 py-1.5 rounded border border-gray-300">
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex gap-3 mt-2">
                            <button
                              onClick={() => reviewQualification(q.id, "VERIFIED")}
                              disabled={qualReviewLoading === q.id}
                              className="text-xs text-green-600 hover:underline flex items-center gap-1"
                            >
                              <CheckCircle className="w-3 h-3" /> Verify
                            </button>
                            <button
                              onClick={() => { setRejectingQual(q.id); setQualReviewNote(""); }}
                              disabled={qualReviewLoading === q.id}
                              className="text-xs text-red-600 hover:underline flex items-center gap-1"
                            >
                              <XCircle className="w-3 h-3" /> Reject
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-400">No qualifications uploaded</p>
                )}
              </div>

              {/* Documents */}
              <div className="mt-4 pt-4 border-t">
                <h3 className="font-semibold text-gray-900 mb-3">Documents</h3>
                <div className="space-y-2">
                  <div className="flex items-center gap-3">{selectedUser.cvUrl ? <a href={selectedUser.cvUrl} className="text-primary-600 hover:underline flex items-center gap-1"><FileText className="w-4 h-4" /> View CV</a> : <span className="text-gray-400">No CV uploaded</span>}</div>
                  <div className="flex items-center gap-3">{selectedUser.profilePhoto ? <a href={selectedUser.profilePhoto} className="text-primary-600 hover:underline flex items-center gap-1"><Eye className="w-4 h-4" /> View Photo</a> : <span className="text-gray-400">No photo</span>}</div>
                </div>
              </div>

              {/* Message User */}
              <div className="mt-4 pt-4 border-t">
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2"><Mail className="w-4 h-4" /> Send Message</h3>
                <div className="space-y-3">
                  <input
                    className="input-field"
                    placeholder="Subject (e.g., Job opportunity found)"
                    value={messageForm.title}
                    onChange={(e) => setMessageForm((f) => ({ ...f, title: e.target.value }))}
                  />
                  <textarea
                    className="input-field"
                    rows={3}
                    placeholder="Write your message to this user..."
                    value={messageForm.message}
                    onChange={(e) => setMessageForm((f) => ({ ...f, message: e.target.value }))}
                  />
                  <button
                    onClick={() => sendMessageToUser(selectedUser.id)}
                    disabled={sendingMessage}
                    className="btn-primary flex items-center gap-2 text-sm"
                  >
                    {sendingMessage ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />} Send Message
                  </button>
                  <p className="text-xs text-gray-400">The user will see this on their dashboard and receive it by email.</p>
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

        {/* POSTS */}
        {tab === "posts" && (
          <div className="space-y-6">
            <div className="card">
              <h3 className="font-semibold text-gray-900 mb-1 flex items-center gap-2"><Plus className="w-5 h-5" /> Create Post / Announcement</h3>
              <p className="text-xs text-gray-500 mb-4">Published posts appear on the <strong>home page</strong> (visible to everyone, even visitors) and on every <strong>registered member&apos;s dashboard</strong>. You can include a photo — great for events, rallies, or field visits.</p>
              <div className="space-y-3">
                <input className="input-field" placeholder="Post title (e.g. Rally at Chemagel Ward)" value={newPost.title} onChange={(e) => setNewPost((p) => ({ ...p, title: e.target.value }))} />
                <textarea className="input-field" rows={4} placeholder="Post content — describe the event, announcement, or news..." value={newPost.content} onChange={(e) => setNewPost((p) => ({ ...p, content: e.target.value }))} />
                <select className="input-field" value={newPost.category} onChange={(e) => setNewPost((p) => ({ ...p, category: e.target.value }))}>
                  <option value="ANNOUNCEMENT">Announcement</option>
                  <option value="NEWS">News</option>
                  <option value="EVENT">Event / Rally</option>
                </select>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1"><Image className="w-4 h-4 inline mr-1" />Photo (optional — attach a rally or event photo)</label>
                  <input type="file" accept="image/*" onChange={handlePostImage} className="input-field text-sm" />
                  {newPost.imageUrl && (
                    <div className="mt-2 relative inline-block">
                      <img src={newPost.imageUrl} alt="Preview" className="h-32 rounded-lg object-cover" />
                      <button type="button" onClick={() => setNewPost((p) => ({ ...p, imageUrl: "" }))} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">×</button>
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
                {posts.map((p) => (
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
              {pending.map((a) => (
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
                <input className="input-field" placeholder="Full Name" value={newManager.fullName} onChange={(e) => setNewManager((m) => ({ ...m, fullName: e.target.value }))} />
                <input className="input-field" type="email" placeholder="Email" value={newManager.email} onChange={(e) => setNewManager((m) => ({ ...m, email: e.target.value }))} />
                <input className="input-field" type="password" placeholder="Password" value={newManager.password} onChange={(e) => setNewManager((m) => ({ ...m, password: e.target.value }))} />
                <button onClick={createManager} disabled={actionLoading === "manager"} className="btn-primary flex items-center gap-2">
                  {actionLoading === "manager" ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />} Create Manager
                </button>
              </div>
            </div>
            <div className="card">
              <h3 className="font-semibold text-gray-900 mb-4">Manager Accounts</h3>
              <div className="space-y-3">
                {managers.map((m) => (
                  <div key={m.id} className="border rounded-lg p-4 flex justify-between items-center">
                    <div>
                      <p className="font-medium">{m.fullName}</p>
                      <p className="text-sm text-gray-500">{m.email}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {m.totpEnabled && <span className="text-xs bg-green-50 text-green-600 px-2 py-1 rounded">2FA</span>}
                      <span className="text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded">Manager</span>
                    </div>
                  </div>
                ))}
                {managers.length === 0 && <p className="text-gray-500 text-center py-4">No managers created yet</p>}
              </div>
            </div>
          </div>
        )}

        {/* CONTENT MANAGEMENT */}
        {tab === "content" && (
          <div className="space-y-4">
            {/* Sub-tab selector */}
            <div className="flex gap-2 flex-wrap">
              {([
                { id: "mentors", label: "Mentors" },
                { id: "training", label: "Training" },
                { id: "scholarships", label: "Scholarships" },
                { id: "stories", label: "Success Stories" },
                { id: "casual", label: "Casual Jobs" },
              ] as { id: typeof contentSub; label: string }[]).map(({ id, label }) => (
                <button key={id} onClick={() => { setContentSub(id); setContentForm({}); fetchContent(id); }}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition ${contentSub === id ? "bg-primary-600 text-white" : "bg-white text-gray-600 border hover:bg-gray-50"}`}>
                  {label}
                </button>
              ))}
            </div>

            {/* Add Form */}
            <div className="card">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <Plus className="w-4 h-4" /> Add {contentSub === "mentors" ? "Mentor" : contentSub === "training" ? "Training Program" : contentSub === "scholarships" ? "Scholarship" : contentSub === "stories" ? "Success Story" : "Casual Job"}
              </h3>
              <div className="space-y-3">
                {contentSub === "mentors" && (<>
                  <input className="input-field" placeholder="Full Name *" value={contentForm.fullName || ""} onChange={(e) => setContentForm((p) => ({ ...p, fullName: e.target.value }))} />
                  <input className="input-field" placeholder="Email *" value={contentForm.email || ""} onChange={(e) => setContentForm((p) => ({ ...p, email: e.target.value }))} />
                  <input className="input-field" placeholder="Phone" value={contentForm.phone || ""} onChange={(e) => setContentForm((p) => ({ ...p, phone: e.target.value }))} />
                  <input className="input-field" placeholder="Profession *" value={contentForm.profession || ""} onChange={(e) => setContentForm((p) => ({ ...p, profession: e.target.value }))} />
                  <input className="input-field" placeholder="Expertise (e.g. Business, Tech)" value={contentForm.expertise || ""} onChange={(e) => setContentForm((p) => ({ ...p, expertise: e.target.value }))} />
                  <textarea className="input-field" rows={2} placeholder="Bio *" value={contentForm.bio || ""} onChange={(e) => setContentForm((p) => ({ ...p, bio: e.target.value }))} />
                </>)}
                {contentSub === "training" && (<>
                  <input className="input-field" placeholder="Title *" value={contentForm.title || ""} onChange={(e) => setContentForm((p) => ({ ...p, title: e.target.value }))} />
                  <input className="input-field" placeholder="Provider *" value={contentForm.provider || ""} onChange={(e) => setContentForm((p) => ({ ...p, provider: e.target.value }))} />
                  <input className="input-field" placeholder="Type (e.g. Vocational, Online)" value={contentForm.type || ""} onChange={(e) => setContentForm((p) => ({ ...p, type: e.target.value }))} />
                  <input className="input-field" placeholder="Location" value={contentForm.location || ""} onChange={(e) => setContentForm((p) => ({ ...p, location: e.target.value }))} />
                  <input className="input-field" placeholder="Enrollment Link" value={contentForm.enrollmentLink || ""} onChange={(e) => setContentForm((p) => ({ ...p, enrollmentLink: e.target.value }))} />
                  <textarea className="input-field" rows={2} placeholder="Description *" value={contentForm.description || ""} onChange={(e) => setContentForm((p) => ({ ...p, description: e.target.value }))} />
                </>)}
                {contentSub === "scholarships" && (<>
                  <input className="input-field" placeholder="Title *" value={contentForm.title || ""} onChange={(e) => setContentForm((p) => ({ ...p, title: e.target.value }))} />
                  <input className="input-field" placeholder="Provider *" value={contentForm.provider || ""} onChange={(e) => setContentForm((p) => ({ ...p, provider: e.target.value }))} />
                  <input className="input-field" placeholder="Type (e.g. Full, Partial)" value={contentForm.type || ""} onChange={(e) => setContentForm((p) => ({ ...p, type: e.target.value }))} />
                  <input className="input-field" placeholder="Amount (e.g. Ksh 50,000)" value={contentForm.amount || ""} onChange={(e) => setContentForm((p) => ({ ...p, amount: e.target.value }))} />
                  <input className="input-field" placeholder="Eligibility *" value={contentForm.eligibility || ""} onChange={(e) => setContentForm((p) => ({ ...p, eligibility: e.target.value }))} />
                  <input className="input-field" placeholder="Application Link" value={contentForm.applicationLink || ""} onChange={(e) => setContentForm((p) => ({ ...p, applicationLink: e.target.value }))} />
                  <textarea className="input-field" rows={2} placeholder="Description *" value={contentForm.description || ""} onChange={(e) => setContentForm((p) => ({ ...p, description: e.target.value }))} />
                </>)}
                {contentSub === "stories" && (<>
                  <input className="input-field" placeholder="Name *" value={contentForm.name || ""} onChange={(e) => setContentForm((p) => ({ ...p, name: e.target.value }))} />
                  <input className="input-field" placeholder="Title/Headline *" value={contentForm.title || ""} onChange={(e) => setContentForm((p) => ({ ...p, title: e.target.value }))} />
                  <textarea className="input-field" rows={4} placeholder="Story *" value={contentForm.story || ""} onChange={(e) => setContentForm((p) => ({ ...p, story: e.target.value }))} />
                </>)}
                {contentSub === "casual" && (<>
                  <input className="input-field" placeholder="Title *" value={contentForm.title || ""} onChange={(e) => setContentForm((p) => ({ ...p, title: e.target.value }))} />
                  <textarea className="input-field" rows={2} placeholder="Description *" value={contentForm.description || ""} onChange={(e) => setContentForm((p) => ({ ...p, description: e.target.value }))} />
                  <input className="input-field" placeholder="Category" value={contentForm.category || ""} onChange={(e) => setContentForm((p) => ({ ...p, category: e.target.value }))} />
                  <input className="input-field" placeholder="Location" value={contentForm.location || ""} onChange={(e) => setContentForm((p) => ({ ...p, location: e.target.value }))} />
                  <input className="input-field" placeholder="Ward" value={contentForm.ward || ""} onChange={(e) => setContentForm((p) => ({ ...p, ward: e.target.value }))} />
                  <input className="input-field" placeholder="Pay (e.g. Ksh 500/day)" value={contentForm.pay || ""} onChange={(e) => setContentForm((p) => ({ ...p, pay: e.target.value }))} />
                  <input className="input-field" placeholder="Workers Needed" value={contentForm.workersNeeded || ""} onChange={(e) => setContentForm((p) => ({ ...p, workersNeeded: e.target.value }))} />
                  <input className="input-field" placeholder="Contact Phone" value={contentForm.contactPhone || ""} onChange={(e) => setContentForm((p) => ({ ...p, contactPhone: e.target.value }))} />
                </>)}
                <button
                  disabled={contentLoading}
                  onClick={async () => {
                    setContentLoading(true);
                    try {
                      const body = contentSub === "stories" ? { ...contentForm, isPublished: true } : contentForm;
                      await fetch(CONTENT_ENDPOINTS[contentSub], {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(body),
                      });
                      setContentForm({});
                      fetchContent(contentSub);
                      setMsg("Added successfully!");
                    } finally { setContentLoading(false); }
                  }}
                  className="btn-primary flex items-center gap-2"
                >
                  {contentLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />} Add
                </button>
              </div>
            </div>

            {/* List */}
            <div className="card">
              <h3 className="font-semibold text-gray-900 mb-3">Existing ({contentList.length})</h3>
              {contentLoading ? (
                <div className="text-center py-8"><Loader2 className="w-6 h-6 animate-spin text-primary-600 mx-auto" /></div>
              ) : contentList.length === 0 ? (
                <p className="text-gray-500 text-center py-8">Nothing added yet</p>
              ) : (
                <div className="space-y-2">
                  {contentList.map((item: any) => (
                    <div key={item.id} className="border rounded-lg p-3 flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-medium text-sm text-gray-900 truncate">{item.title || item.fullName || item.name || "(untitled)"}</p>
                        <p className="text-xs text-gray-500 truncate">{item.provider || item.profession || item.category || item.ward || ""}</p>
                      </div>
                      <button onClick={() => deleteContent(contentSub, item.id)} className="text-red-500 hover:text-red-700 text-xs shrink-0">Delete</button>
                    </div>
                  ))}
                </div>
              )}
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
                    <input className="input-field w-40" placeholder="6-digit code" maxLength={6} value={totpCode} onChange={(e) => setTotpCode(e.target.value)} />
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
              <p className="text-sm text-gray-500">Configure SMTP settings in your environment variables.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

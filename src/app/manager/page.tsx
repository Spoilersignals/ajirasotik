"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  FileText, Briefcase, Users, Lock, Mail, Eye, CheckCircle,
  XCircle, Loader2, Plus, Search, LogOut, Key, X, Shield,
} from "lucide-react";

type Tab = "posts" | "vacancies" | "users" | "settings";

export default function ManagerDashboard() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("posts");
  const [loading, setLoading] = useState(true);
  const [posts, setPosts] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [search, setSearch] = useState("");
  const [msg, setMsg] = useState("");
  const [actionLoading, setActionLoading] = useState("");

  // 2FA state
  const [totpEnabled, setTotpEnabled] = useState(false);
  const [totpSecret, setTotpSecret] = useState("");
  const [totpUri, setTotpUri] = useState("");
  const [totpCode, setTotpCode] = useState("");

  // 2FA verification modal
  const [show2FA, setShow2FA] = useState(false);
  const [twoFAStep, setTwoFAStep] = useState<"totp" | "email">("totp");
  const [twoFACode, setTwoFACode] = useState("");
  const [pendingAction, setPendingAction] = useState<(() => Promise<void>) | null>(null);
  const [emailSent, setEmailSent] = useState(false);

  // Post form
  const [newPost, setNewPost] = useState({ title: "", content: "", category: "ANNOUNCEMENT" });

  // Vacancy form
  const [newVacancy, setNewVacancy] = useState({ title: "", content: "", description: "" });

  useEffect(() => {
    fetch("/api/auth/me")
      .then(r => r.json())
      .then(data => { if (!data.loggedIn || data.role !== "MANAGER") { router.push("/auth/login"); return; } })
      .catch(() => router.push("/auth/login"))
      .finally(() => setLoading(false));
  }, [router]);

  const fetchPosts = useCallback(async () => {
    const res = await fetch("/api/admin/posts");
    const data = await res.json();
    setPosts(data.posts || []);
  }, []);

  const fetchUsers = useCallback(async () => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    const res = await fetch(`/api/admin/users?${params}`);
    const data = await res.json();
    setUsers(data.users || []);
  }, [search]);

  useEffect(() => {
    if (tab === "posts" || tab === "vacancies") fetchPosts();
    if (tab === "users") fetchUsers();
  }, [tab, fetchPosts, fetchUsers]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
  };

  // Execute action with 2FA if enabled
  const executeWith2FA = (action: () => Promise<void>) => {
    if (totpEnabled) {
      setPendingAction(() => action);
      setTwoFAStep("totp");
      setTwoFACode("");
      setEmailSent(false);
      setShow2FA(true);
    } else {
      action();
    }
  };

  const handleTOTPVerify = async () => {
    setActionLoading("2fa-verify");
    const res = await fetch("/api/admin/2fa/validate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: twoFACode }) });
    const data = await res.json();
    if (data.valid) {
      setTwoFAStep("email");
      setTwoFACode("");
      // Send email code
      await fetch("/api/admin/2fa/email-code", { method: "POST" });
      setEmailSent(true);
    } else {
      setMsg("Invalid authenticator code");
    }
    setActionLoading("");
  };

  const handleEmailVerify = async () => {
    setActionLoading("2fa-email");
    const res = await fetch("/api/admin/2fa/email-verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: twoFACode }) });
    const data = await res.json();
    if (data.valid) {
      setShow2FA(false);
      if (pendingAction) { await pendingAction(); setPendingAction(null); }
    } else {
      setMsg("Invalid email code");
    }
    setActionLoading("");
  };

  const createPost = async () => {
    if (!newPost.title || !newPost.content) { setMsg("Title and content required"); return; }
    const doCreate = async () => {
      setActionLoading("post");
      const res = await fetch("/api/admin/posts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(newPost) });
      if (res.ok) { setNewPost({ title: "", content: "", category: "ANNOUNCEMENT" }); fetchPosts(); setMsg("Post submitted for admin approval!"); }
      else { const d = await res.json(); setMsg(d.error || "Failed"); }
      setActionLoading("");
    };
    executeWith2FA(doCreate);
  };

  const createVacancy = async () => {
    if (!newVacancy.title || !newVacancy.content) { setMsg("Title and content required"); return; }
    const doCreate = async () => {
      setActionLoading("vacancy");
      const res = await fetch("/api/admin/posts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title: newVacancy.title, content: newVacancy.content, category: "VACANCY" }) });
      if (res.ok) { setNewVacancy({ title: "", content: "", description: "" }); fetchPosts(); setMsg("Vacancy submitted for admin approval!"); }
      else { const d = await res.json(); setMsg(d.error || "Failed"); }
      setActionLoading("");
    };
    executeWith2FA(doCreate);
  };

  const setup2FA = async () => {
    setActionLoading("2fa-setup");
    const res = await fetch("/api/admin/2fa/setup", { method: "POST" });
    const data = await res.json();
    if (data.secret) { setTotpSecret(data.secret); setTotpUri(data.uri); }
    setActionLoading("");
  };

  const enable2FA = async () => {
    const res = await fetch("/api/admin/2fa/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: totpCode }) });
    const data = await res.json();
    if (data.success) { setTotpEnabled(true); setMsg("2FA enabled successfully!"); setTotpCode(""); }
    else setMsg("Invalid code. Try again.");
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary-600" /></div>;
  }

  const tabs: { id: Tab; label: string; icon: any }[] = [
    { id: "posts", label: "Posts", icon: FileText },
    { id: "vacancies", label: "Vacancies", icon: Briefcase },
    { id: "users", label: "Users", icon: Users },
    { id: "settings", label: "2FA Settings", icon: Lock },
  ];

  const statusBadge = (post: any) => {
    if (post.isApproved) return <span className="text-xs bg-green-50 text-green-600 px-2 py-0.5 rounded">Approved</span>;
    if (post.status === "REJECTED") return <span className="text-xs bg-red-50 text-red-600 px-2 py-0.5 rounded">Rejected</span>;
    return <span className="text-xs bg-amber-50 text-amber-600 px-2 py-0.5 rounded">Pending Approval</span>;
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-indigo-900 text-white px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Shield className="w-6 h-6 text-indigo-300" />
            <h1 className="text-lg font-bold">AJIRA SOTIK Manager</h1>
          </div>
          <button onClick={handleLogout} className="flex items-center gap-2 text-gray-300 hover:text-white text-sm">
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Tabs */}
        <div className="flex gap-2 overflow-x-auto mb-6 pb-2">
          {tabs.map(t => (
            <button key={t.id} onClick={() => { setTab(t.id); setMsg(""); }}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition ${tab === t.id ? "bg-indigo-600 text-white" : "bg-white text-gray-600 hover:bg-gray-50"}`}>
              <t.icon className="w-4 h-4" /> {t.label}
            </button>
          ))}
        </div>

        {msg && <div className="bg-indigo-50 text-indigo-700 px-4 py-3 rounded-lg mb-4 text-sm flex justify-between"><span>{msg}</span><button onClick={() => setMsg("")}><X className="w-4 h-4" /></button></div>}

        {/* 2FA VERIFICATION MODAL */}
        {show2FA && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl max-w-sm w-full p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2"><Lock className="w-5 h-5" /> Two-Step Verification</h3>
              {twoFAStep === "totp" ? (
                <div className="space-y-4">
                  <p className="text-sm text-gray-600">Enter the 6-digit code from your Google Authenticator app:</p>
                  <input className="input-field text-center text-2xl tracking-widest" maxLength={6} placeholder="000000" value={twoFACode} onChange={e => setTwoFACode(e.target.value)} />
                  <div className="flex gap-3">
                    <button onClick={handleTOTPVerify} disabled={actionLoading === "2fa-verify" || twoFACode.length !== 6} className="btn-primary flex-1">
                      {actionLoading === "2fa-verify" ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : "Verify"}
                    </button>
                    <button onClick={() => { setShow2FA(false); setPendingAction(null); }} className="btn-outline flex-1">Cancel</button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-sm text-gray-600">A verification code has been sent to your email. Enter it below:</p>
                  <input className="input-field text-center text-2xl tracking-widest" maxLength={6} placeholder="000000" value={twoFACode} onChange={e => setTwoFACode(e.target.value)} />
                  <div className="flex gap-3">
                    <button onClick={handleEmailVerify} disabled={actionLoading === "2fa-email" || twoFACode.length !== 6} className="btn-primary flex-1">
                      {actionLoading === "2fa-email" ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : "Verify & Submit"}
                    </button>
                    <button onClick={() => { setShow2FA(false); setPendingAction(null); }} className="btn-outline flex-1">Cancel</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* POSTS TAB */}
        {tab === "posts" && (
          <div className="space-y-6">
            <div className="card">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2"><Plus className="w-5 h-5" /> Create Post</h3>
              <p className="text-sm text-gray-500 mb-4">Posts will be sent to the admin for approval before appearing on the homepage.</p>
              <div className="space-y-3">
                <input className="input-field" placeholder="Post title" value={newPost.title} onChange={e => setNewPost(p => ({ ...p, title: e.target.value }))} />
                <textarea className="input-field" rows={4} placeholder="Post content..." value={newPost.content} onChange={e => setNewPost(p => ({ ...p, content: e.target.value }))} />
                <select className="input-field" value={newPost.category} onChange={e => setNewPost(p => ({ ...p, category: e.target.value }))}>
                  <option value="ANNOUNCEMENT">Announcement</option>
                  <option value="NEWS">News</option>
                </select>
                <button onClick={createPost} disabled={actionLoading === "post"} className="btn-primary flex items-center gap-2">
                  {actionLoading === "post" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />} Submit Post
                </button>
              </div>
            </div>

            <div className="card">
              <h3 className="font-semibold text-gray-900 mb-4">My Posts</h3>
              <div className="space-y-3">
                {posts.filter(p => p.category !== "VACANCY").map(p => (
                  <div key={p.id} className="border rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-medium">{p.title}</h4>
                      {statusBadge(p)}
                      <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">{p.category}</span>
                    </div>
                    <p className="text-sm text-gray-600 line-clamp-2">{p.content}</p>
                  </div>
                ))}
                {posts.filter(p => p.category !== "VACANCY").length === 0 && <p className="text-gray-500 text-center py-4">No posts yet</p>}
              </div>
            </div>
          </div>
        )}

        {/* VACANCIES TAB */}
        {tab === "vacancies" && (
          <div className="space-y-6">
            <div className="card">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2"><Briefcase className="w-5 h-5" /> Post a Vacancy</h3>
              <p className="text-sm text-gray-500 mb-4">Post job vacancies that will appear on the homepage after admin approval.</p>
              <div className="space-y-3">
                <input className="input-field" placeholder="Job title (e.g., Farm Manager)" value={newVacancy.title} onChange={e => setNewVacancy(v => ({ ...v, title: e.target.value }))} />
                <textarea className="input-field" rows={5} placeholder="Job description, requirements, salary, location, how to apply..." value={newVacancy.content} onChange={e => setNewVacancy(v => ({ ...v, content: e.target.value }))} />
                <button onClick={createVacancy} disabled={actionLoading === "vacancy"} className="btn-primary flex items-center gap-2">
                  {actionLoading === "vacancy" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Briefcase className="w-4 h-4" />} Submit Vacancy
                </button>
              </div>
            </div>

            <div className="card">
              <h3 className="font-semibold text-gray-900 mb-4">My Vacancies</h3>
              <div className="space-y-3">
                {posts.filter(p => p.category === "VACANCY").map(p => (
                  <div key={p.id} className="border rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-medium">{p.title}</h4>
                      {statusBadge(p)}
                    </div>
                    <p className="text-sm text-gray-600 line-clamp-2">{p.content}</p>
                  </div>
                ))}
                {posts.filter(p => p.category === "VACANCY").length === 0 && <p className="text-gray-500 text-center py-4">No vacancies posted yet</p>}
              </div>
            </div>
          </div>
        )}

        {/* USERS TAB */}
        {tab === "users" && (
          <div className="space-y-4">
            <div className="flex gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                <input className="input-field pl-10" placeholder="Search users..." value={search} onChange={e => setSearch(e.target.value)} onKeyDown={e => e.key === "Enter" && fetchUsers()} />
              </div>
              <button onClick={fetchUsers} className="btn-primary"><Search className="w-4 h-4" /></button>
            </div>

            <div className="card overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="border-b text-left text-gray-500">
                  <th className="pb-3 pr-4">Name</th><th className="pb-3 pr-4">Email</th><th className="pb-3 pr-4">Ward</th><th className="pb-3 pr-4">Skills</th><th className="pb-3">View</th>
                </tr></thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id} className="border-b last:border-0 hover:bg-gray-50">
                      <td className="py-3 pr-4 font-medium">{u.fullName}</td>
                      <td className="py-3 pr-4 text-gray-600">{u.email}</td>
                      <td className="py-3 pr-4 text-gray-600">{u.ward}</td>
                      <td className="py-3 pr-4 text-gray-600 max-w-[200px] truncate">{u.skills}</td>
                      <td className="py-3"><button onClick={() => setSelectedUser(u)} className="text-indigo-600 hover:underline flex items-center gap-1"><Eye className="w-4 h-4" /> View</button></td>
                    </tr>
                  ))}
                  {users.length === 0 && <tr><td colSpan={5} className="py-8 text-center text-gray-500">No users found</td></tr>}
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
                <div className="sm:col-span-2"><span className="text-gray-500">Skills:</span> <span className="font-medium">{selectedUser.skills}</span></div>
                <div className="sm:col-span-2"><span className="text-gray-500">Career Interests:</span> <span className="font-medium">{selectedUser.careerInterests}</span></div>
              </div>
              <div className="mt-4"><button onClick={() => setSelectedUser(null)} className="btn-outline">Close</button></div>
            </div>
          </div>
        )}

        {/* 2FA SETTINGS TAB */}
        {tab === "settings" && (
          <div className="space-y-6">
            <div className="card">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2"><Key className="w-5 h-5" /> Google Authenticator</h3>
              <p className="text-sm text-gray-500 mb-4">Enable 2FA to add an extra security step when publishing posts and vacancies.</p>
              {totpEnabled ? (
                <div className="flex items-center gap-3 text-green-600"><CheckCircle className="w-5 h-5" /> 2FA is enabled. You&apos;ll need to verify before publishing.</div>
              ) : totpSecret ? (
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-gray-600 mb-2">Add this key to Google Authenticator app:</p>
                    <code className="bg-gray-100 px-4 py-2 rounded text-sm font-mono block break-all">{totpSecret}</code>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-2">Or use this URI in your authenticator app:</p>
                    <code className="bg-gray-100 px-4 py-2 rounded text-xs font-mono block break-all">{totpUri}</code>
                  </div>
                  <div className="flex gap-3">
                    <input className="input-field w-40" placeholder="6-digit code" maxLength={6} value={totpCode} onChange={e => setTotpCode(e.target.value)} />
                    <button onClick={enable2FA} className="btn-primary">Verify & Enable</button>
                  </div>
                </div>
              ) : (
                <button onClick={setup2FA} disabled={actionLoading === "2fa-setup"} className="btn-primary flex items-center gap-2">
                  {actionLoading === "2fa-setup" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />} Setup Google Authenticator
                </button>
              )}
            </div>

            <div className="card">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2"><Mail className="w-5 h-5" /> Email Verification</h3>
              <p className="text-sm text-gray-600">When 2FA is enabled, an email verification code will also be sent to your email as a second step before publishing changes.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

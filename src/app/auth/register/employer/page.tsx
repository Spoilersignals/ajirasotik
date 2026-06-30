"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Building2,
  Mail,
  Phone,
  Lock,
  MapPin,
  Globe,
  FileText,
  Loader2,
  Check,
  AlertCircle,
} from "lucide-react";
import { WARDS } from "@/lib/utils";

export default function EmployerRegisterPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const [form, setForm] = useState({
    companyName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    description: "",
    website: "",
    ward: "",
    location: "",
    agreeTerms: false,
  });

  const update = (field: string, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.companyName || !form.email || !form.phone || !form.password || !form.ward || !form.location) {
      setError("Please fill in all required fields.");
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(form.email)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (form.phone.length !== 10) {
      setError("Phone number must be exactly 10 digits.");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (!form.agreeTerms) {
      setError("You must agree to the terms.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register/employer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Registration failed");
      setSuccess(true);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center card">
          <div className="w-16 h-16 bg-secondary-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Check className="w-8 h-8 text-secondary-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Registration Submitted!</h2>
          <p className="text-gray-600 mb-2">
            Your employer account has been submitted for verification.
          </p>
          <div className="bg-amber-50 text-amber-700 px-4 py-3 rounded-lg text-sm mb-6">
            <AlertCircle className="w-4 h-4 inline mr-2" />
            Admin will review and approve your account within 24-48 hours.
          </div>
          <Link href="/auth/login" className="btn-secondary inline-block">
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Employer Registration</h1>
          <p className="text-gray-600 mt-2">Post jobs and find talented youth in Sotik</p>
        </div>

        <div className="card">
          <div className="bg-amber-50 text-amber-700 px-4 py-3 rounded-lg text-sm mb-6">
            <AlertCircle className="w-4 h-4 inline mr-2" />
            Employer accounts require admin verification before activation.
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg mb-6 text-sm">{error}</div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Company Name *</label>
              <div className="relative">
                <Building2 className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                <input type="text" className="input-field pl-10" placeholder="Your Company" value={form.companyName} onChange={(e) => update("companyName", e.target.value)} />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <input type="email" className="input-field pl-10" placeholder="company@example.com" value={form.email} onChange={(e) => update("email", e.target.value)} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone *</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <input type="tel" inputMode="numeric" className="input-field pl-10" placeholder="0700 000 000" maxLength={10} value={form.phone} onChange={(e) => update("phone", e.target.value.replace(/\D/g, "").slice(0, 10))} />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password *</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <input type="password" className="input-field pl-10" placeholder="Min 6 characters" value={form.password} onChange={(e) => update("password", e.target.value)} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Confirm Password *</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <input type="password" className="input-field pl-10" placeholder="Confirm" value={form.confirmPassword} onChange={(e) => update("confirmPassword", e.target.value)} />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Company Description</label>
              <textarea className="input-field" rows={3} placeholder="Describe your company..." value={form.description} onChange={(e) => update("description", e.target.value)} />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Website (optional)</label>
              <div className="relative">
                <Globe className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                <input type="url" className="input-field pl-10" placeholder="https://yourcompany.com" value={form.website} onChange={(e) => update("website", e.target.value)} />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Ward *</label>
                <select className="input-field" value={form.ward} onChange={(e) => update("ward", e.target.value)}>
                  <option value="">Select Ward</option>
                  {WARDS.map((w) => (
                    <option key={w} value={w}>{w}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Location *</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <input type="text" className="input-field pl-10" placeholder="Sotik Town" value={form.location} onChange={(e) => update("location", e.target.value)} />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Company Logo</label>
              <input type="file" accept="image/*" className="text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-secondary-50 file:text-secondary-700 hover:file:bg-secondary-100" />
            </div>

            <div className="pt-4 border-t">
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" className="w-4 h-4 text-secondary-600 rounded" checked={form.agreeTerms} onChange={(e) => update("agreeTerms", e.target.checked)} />
                <span className="text-sm text-gray-700">I agree to the Terms of Service and Privacy Policy *</span>
              </label>
            </div>

            <button type="submit" disabled={loading} className="btn-secondary w-full flex items-center justify-center gap-2">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Building2 className="w-4 h-4" />}
              {loading ? "Submitting..." : "Register as Employer"}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-gray-500 mt-6">
          Already have an account?{" "}
          <Link href="/auth/login" className="text-secondary-600 hover:underline font-medium">Login</Link>
          {" · "}
          <Link href="/auth/register" className="text-primary-600 hover:underline font-medium">Register as Youth</Link>
        </p>
      </div>
    </div>
  );
}

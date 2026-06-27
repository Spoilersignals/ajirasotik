"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  User, Mail, Phone, Lock, MapPin, GraduationCap, Briefcase,
  ChevronRight, ChevronLeft, Check, Loader2,
} from "lucide-react";
import { WARDS, EDUCATION_LEVELS, SKILL_CATEGORIES } from "@/lib/utils";

const PROFESSIONS = [
  "Teacher", "Nurse", "Doctor", "Engineer", "Farmer", "Driver",
  "Mechanic", "Electrician", "Plumber", "Carpenter", "Mason",
  "Tailor", "Chef/Cook", "Accountant", "Lawyer", "Social Worker",
  "IT Professional", "Business Person", "Student", "Other",
];

const STEPS = ["Personal Info", "Professional Details", "Bio & Finish"];

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [verificationStep, setVerificationStep] = useState(false);
  const [verificationCode, setVerificationCode] = useState("");
  const [verificationEmail, setVerificationEmail] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);

  const [form, setForm] = useState({
    fullName: "", email: "", phone: "", password: "", confirmPassword: "",
    gender: "", age: "", ward: "", location: "",
    profession: "", educationLevel: "", courseStudied: "", skills: "",
    workExperience: "", bio: "", agreeTerms: false,
  });

  const update = (field: string, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setError("");
  };

  const validateStep = () => {
    if (step === 0) {
      if (!form.fullName || !form.email || !form.phone || !form.password || !form.gender || !form.age || !form.ward || !form.location) {
        setError("Please fill in all required fields.");
        return false;
      }
      if (form.password.length < 6) { setError("Password must be at least 6 characters."); return false; }
      if (form.password !== form.confirmPassword) { setError("Passwords do not match."); return false; }
    }
    if (step === 1) {
      if (!form.profession || !form.educationLevel || !form.courseStudied || !form.skills) {
        setError("Please fill in all required fields.");
        return false;
      }
    }
    if (step === 2) {
      if (!form.agreeTerms) { setError("You must agree to the terms and conditions."); return false; }
    }
    return true;
  };

  const nextStep = () => { if (validateStep()) setStep((s) => Math.min(s + 1, 2)); };
  const prevStep = () => setStep((s) => Math.max(s - 1, 0));

  const handleSubmit = async () => {
    if (!validateStep()) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, age: parseInt(form.age) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Registration failed");
      if (data.requiresVerification) {
        setVerificationEmail(form.email);
        setVerificationStep(true);
      } else {
        setSuccess(true);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    if (verificationCode.length !== 6) { setError("Please enter the 6-digit code"); return; }
    setVerifying(true);
    setError("");
    try {
      const res = await fetch("/api/auth/verify-email", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: verificationEmail, code: verificationCode }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Verification failed");
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setVerifying(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    setError("");
    try {
      const res = await fetch("/api/auth/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: verificationEmail }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to resend code");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setResending(false);
    }
  };

  if (verificationStep) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="max-w-md w-full card">
          <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Mail className="w-8 h-8 text-primary-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2 text-center">Verify Your Email</h2>
          <p className="text-gray-600 mb-6 text-center">
            We sent a 6-digit verification code to <strong>{verificationEmail}</strong>
          </p>
          {error && <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg mb-4 text-sm">{error}</div>}
          <input
            type="text"
            className="input-field text-center text-2xl tracking-widest font-bold mb-4"
            placeholder="000000"
            maxLength={6}
            value={verificationCode}
            onChange={(e) => { setVerificationCode(e.target.value.replace(/\D/g, "")); setError(""); }}
          />
          <button
            onClick={handleVerify}
            disabled={verifying}
            className="btn-primary w-full flex items-center justify-center gap-2 mb-3"
          >
            {verifying ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
            {verifying ? "Verifying..." : "Verify Email"}
          </button>
          <button
            onClick={handleResend}
            disabled={resending}
            className="w-full text-sm text-primary-600 hover:underline font-medium"
          >
            {resending ? "Sending..." : "Didn't receive the code? Resend"}
          </button>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center card">
          <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Check className="w-8 h-8 text-primary-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Welcome to AJIRA SOTIK!</h2>
          <p className="text-gray-600 mb-4">Your account has been created successfully.</p>
          <p className="text-sm text-gray-500 mb-6">You can now login and upload your qualifications and certifications.</p>
          <Link href="/auth/login" className="btn-primary inline-block">Login to Your Account</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Join AJIRA SOTIK</h1>
          <p className="text-gray-600 mt-2">Create your profile and register your skills</p>
        </div>

        <div className="flex items-center justify-center mb-8 gap-2">
          {STEPS.map((label, i) => (
            <div key={label} className="flex items-center">
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium ${i <= step ? "bg-primary-600 text-white" : "bg-gray-200 text-gray-500"}`}>
                <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-xs">
                  {i < step ? "✓" : i + 1}
                </span>
                <span className="hidden sm:inline">{label}</span>
              </div>
              {i < 2 && <ChevronRight className="w-4 h-4 text-gray-300 mx-1" />}
            </div>
          ))}
        </div>

        <div className="card">
          {error && <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg mb-6 text-sm">{error}</div>}

          {step === 0 && (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Personal Information</h2>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                <div className="relative">
                  <User className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <input type="text" className="input-field pl-10" placeholder="Your full name" value={form.fullName} onChange={(e) => update("fullName", e.target.value)} />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                    <input type="email" className="input-field pl-10" placeholder="your@email.com" value={form.email} onChange={(e) => update("email", e.target.value)} />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone *</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                    <input type="tel" className="input-field pl-10" placeholder="0700 000 000" value={form.phone} onChange={(e) => update("phone", e.target.value)} />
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
                    <input type="password" className="input-field pl-10" placeholder="Confirm password" value={form.confirmPassword} onChange={(e) => update("confirmPassword", e.target.value)} />
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Gender *</label>
                  <select className="input-field" value={form.gender} onChange={(e) => update("gender", e.target.value)}>
                    <option value="">Select</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Age *</label>
                  <input type="number" className="input-field" placeholder="18" min="15" max="45" value={form.age} onChange={(e) => update("age", e.target.value)} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Ward *</label>
                  <select className="input-field" value={form.ward} onChange={(e) => update("ward", e.target.value)}>
                    <option value="">Select Ward</option>
                    {WARDS.map((w) => <option key={w} value={w}>{w}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Location / Town *</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <input type="text" className="input-field pl-10" placeholder="e.g., Sotik Town" value={form.location} onChange={(e) => update("location", e.target.value)} />
                </div>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Professional Details</h2>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Profession *</label>
                <div className="relative">
                  <Briefcase className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <select className="input-field pl-10" value={form.profession} onChange={(e) => update("profession", e.target.value)}>
                    <option value="">Select Profession</option>
                    {PROFESSIONS.map((p) => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Education Level *</label>
                  <div className="relative">
                    <GraduationCap className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                    <select className="input-field pl-10" value={form.educationLevel} onChange={(e) => update("educationLevel", e.target.value)}>
                      <option value="">Select Level</option>
                      {EDUCATION_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Course Studied *</label>
                  <input type="text" className="input-field" placeholder="e.g., Agriculture, Computer Science" value={form.courseStudied} onChange={(e) => update("courseStudied", e.target.value)} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Skills * (comma separated)</label>
                <input type="text" className="input-field" placeholder="e.g., Farming, Driving, Graphic Design" value={form.skills} onChange={(e) => update("skills", e.target.value)} />
                <p className="text-xs text-gray-500 mt-1">Categories: {SKILL_CATEGORIES.join(", ")}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Work Experience (optional)</label>
                <textarea className="input-field" rows={3} placeholder="Describe any work experience..." value={form.workExperience} onChange={(e) => update("workExperience", e.target.value)} />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Bio & Finish</h2>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Bio (optional)</label>
                <textarea className="input-field" rows={4} placeholder="Tell us about yourself..." value={form.bio} onChange={(e) => update("bio", e.target.value)} />
              </div>
              <p className="text-sm text-gray-500">You can upload your qualifications and certifications after creating your account.</p>
              <div className="pt-4 border-t">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" className="w-4 h-4 text-primary-600 rounded" checked={form.agreeTerms} onChange={(e) => update("agreeTerms", e.target.checked)} />
                  <span className="text-sm text-gray-700">I agree to the Terms of Service and Privacy Policy *</span>
                </label>
              </div>
            </div>
          )}

          <div className="flex justify-between mt-8">
            {step > 0 ? (
              <button onClick={prevStep} className="flex items-center gap-2 text-gray-600 hover:text-gray-900 font-medium">
                <ChevronLeft className="w-4 h-4" /> Previous
              </button>
            ) : <div />}
            {step < 2 ? (
              <button onClick={nextStep} className="btn-primary flex items-center gap-2">
                Next <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button onClick={handleSubmit} disabled={loading} className="btn-primary flex items-center gap-2">
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                {loading ? "Creating Account..." : "Create Account"}
              </button>
            )}
          </div>
        </div>

        <p className="text-center text-sm text-gray-500 mt-6">
          Already have an account?{" "}
          <Link href="/auth/login" className="text-primary-600 hover:underline font-medium">Login</Link>
        </p>
      </div>
    </div>
  );
}

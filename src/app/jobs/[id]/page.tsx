"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Briefcase, MapPin, Clock, Building2, GraduationCap,
  DollarSign, Send, ArrowLeft, Loader2, Check, Users,
} from "lucide-react";
import { formatDate } from "@/lib/utils";

export default function JobDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [job, setJob] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [applied, setApplied] = useState(false);
  const [coverLetter, setCoverLetter] = useState("");
  const [showApplyForm, setShowApplyForm] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/jobs/${params.id}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error) throw new Error(data.error);
        setJob(data);
      })
      .catch(() => setError("Job not found"))
      .finally(() => setLoading(false));
  }, [params.id]);

  const handleApply = async () => {
    setApplying(true);
    setError("");
    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId: params.id, coverLetter }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setApplied(true);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!job || error === "Job not found") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Job Not Found</h2>
          <Link href="/jobs" className="text-primary-600 hover:underline">Browse all jobs</Link>
        </div>
      </div>
    );
  }

  const typeBadgeColor: Record<string, string> = {
    FULL_TIME: "bg-primary-100 text-primary-700",
    PART_TIME: "bg-secondary-100 text-secondary-700",
    CASUAL: "bg-amber-100 text-amber-700",
    INTERNSHIP: "bg-purple-100 text-purple-700",
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <button onClick={() => router.back()} className="flex items-center gap-2 text-gray-500 hover:text-gray-700">
            <ArrowLeft className="w-4 h-4" /> Back to Jobs
          </button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            <div className="card">
              <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium mb-3 ${typeBadgeColor[job.type] || "bg-gray-100"}`}>
                {job.type.replace("_", " ")}
              </span>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">{job.title}</h1>
              <div className="flex flex-wrap gap-4 text-gray-500 mt-3">
                <div className="flex items-center gap-1.5">
                  <Building2 className="w-4 h-4" />
                  <span>{job.employer.companyName}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4" />
                  <span>{job.location}, {job.ward}</span>
                </div>
                {job.salary && (
                  <div className="flex items-center gap-1.5">
                    <DollarSign className="w-4 h-4" />
                    <span>{job.salary}</span>
                  </div>
                )}
                <div className="flex items-center gap-1.5">
                  <Users className="w-4 h-4" />
                  <span>{job.applicationCount} applications</span>
                </div>
              </div>
            </div>

            <div className="card">
              <h2 className="text-xl font-semibold mb-4">Job Description</h2>
              <div className="prose text-gray-700 whitespace-pre-wrap">{job.description}</div>
            </div>

            <div className="card">
              <h2 className="text-xl font-semibold mb-4">Requirements</h2>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <GraduationCap className="w-5 h-5 text-primary-600 mt-0.5" />
                  <div>
                    <p className="font-medium text-gray-900">Education</p>
                    <p className="text-gray-600">{job.educationRequirement || "Not specified"}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Briefcase className="w-5 h-5 text-primary-600 mt-0.5" />
                  <div>
                    <p className="font-medium text-gray-900">Required Skills</p>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {job.requiredSkills.split(",").map((skill: string) => (
                        <span key={skill} className="bg-primary-50 text-primary-700 text-sm px-3 py-1 rounded-full">{skill.trim()}</span>
                      ))}
                    </div>
                  </div>
                </div>
                {job.applicationDeadline && (
                  <div className="flex items-start gap-3">
                    <Clock className="w-5 h-5 text-primary-600 mt-0.5" />
                    <div>
                      <p className="font-medium text-gray-900">Application Deadline</p>
                      <p className="text-gray-600">{formatDate(job.applicationDeadline)}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Apply Section */}
            {applied ? (
              <div className="card bg-primary-50 border-primary-200">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                    <Check className="w-5 h-5 text-primary-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-primary-900">Application Submitted!</p>
                    <p className="text-sm text-primary-700">The employer will review your application.</p>
                  </div>
                </div>
              </div>
            ) : showApplyForm ? (
              <div className="card">
                <h2 className="text-xl font-semibold mb-4">Apply for this Position</h2>
                {error && <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg mb-4 text-sm">{error}</div>}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Cover Letter (optional)</label>
                  <textarea
                    className="input-field"
                    rows={5}
                    placeholder="Tell the employer why you're a great fit..."
                    value={coverLetter}
                    onChange={(e) => setCoverLetter(e.target.value)}
                  />
                </div>
                <div className="flex gap-3">
                  <button onClick={handleApply} disabled={applying} className="btn-primary flex items-center gap-2">
                    {applying ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                    {applying ? "Submitting..." : "Submit Application"}
                  </button>
                  <button onClick={() => setShowApplyForm(false)} className="btn-outline">Cancel</button>
                </div>
              </div>
            ) : (
              <button onClick={() => setShowApplyForm(true)} className="btn-primary w-full py-3 text-lg flex items-center justify-center gap-2">
                <Send className="w-5 h-5" /> Apply Now
              </button>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <div className="card">
              <h3 className="font-semibold text-gray-900 mb-3">About the Employer</h3>
              <p className="font-medium text-gray-900">{job.employer.companyName}</p>
              <p className="text-sm text-gray-500 mt-1">{job.employer.location}, {job.employer.ward || job.ward}</p>
              {job.employer.description && <p className="text-sm text-gray-600 mt-3">{job.employer.description}</p>}
            </div>

            <div className="card">
              <h3 className="font-semibold text-gray-900 mb-3">Job Summary</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Type</span>
                  <span className="font-medium">{job.type.replace("_", " ")}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Location</span>
                  <span className="font-medium">{job.ward}</span>
                </div>
                {job.salary && (
                  <div className="flex justify-between">
                    <span className="text-gray-500">Salary</span>
                    <span className="font-medium">{job.salary}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-500">Posted</span>
                  <span className="font-medium">{formatDate(job.createdAt)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

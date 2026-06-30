"use client";

import { useState, useEffect } from "react";
import { FileText, Download, Plus, Trash2, User, Mail, Phone, MapPin, GraduationCap, Briefcase, Check } from "lucide-react";

const TEMPLATES = ["Graduate CV", "Technical CV", "Internship CV"];

interface CVData {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  summary: string;
  education: { institution: string; qualification: string; year: string }[];
  experience: { company: string; role: string; duration: string; description: string }[];
  skills: string;
  references: { name: string; title: string; contact: string }[];
}

export default function CVBuilderPage() {
  const [template, setTemplate] = useState(0);
  const [showPreview, setShowPreview] = useState(false);
  const [prefilled, setPrefilled] = useState(false);
  const [cv, setCv] = useState<CVData>({
    fullName: "",
    email: "",
    phone: "",
    location: "",
    summary: "",
    education: [{ institution: "", qualification: "", year: "" }],
    experience: [{ company: "", role: "", duration: "", description: "" }],
    skills: "",
    references: [{ name: "", title: "", contact: "" }],
  });

  useEffect(() => {
    fetch("/api/user/profile")
      .then((r) => r.json())
      .then((data) => {
        if (data.error || !data.user) return;
        const u = data.user;
        const education = (u.qualifications || []).length > 0
          ? u.qualifications.map((q: any) => ({ institution: q.institution, qualification: q.title, year: q.year || "" }))
          : [{ institution: "", qualification: `${u.educationLevel || ""} - ${u.courseStudied || ""}`, year: "" }];

        setCv({
          fullName: u.fullName || "",
          email: u.email || "",
          phone: u.phone || "",
          location: u.location ? `${u.location}, ${u.ward}` : "",
          summary: u.bio || "",
          education,
          experience: u.workExperience
            ? [{ company: "", role: u.profession || "", duration: "", description: u.workExperience }]
            : [{ company: "", role: "", duration: "", description: "" }],
          skills: u.skills || "",
          references: [{ name: "", title: "", contact: "" }],
        });
        setPrefilled(true);
      })
      .catch(() => {});
  }, []);

  const addEducation = () => setCv({ ...cv, education: [...cv.education, { institution: "", qualification: "", year: "" }] });
  const addExperience = () => setCv({ ...cv, experience: [...cv.experience, { company: "", role: "", duration: "", description: "" }] });
  const addReference = () => setCv({ ...cv, references: [...cv.references, { name: "", title: "", contact: "" }] });

  const removeEducation = (i: number) => setCv({ ...cv, education: cv.education.filter((_, idx) => idx !== i) });
  const removeExperience = (i: number) => setCv({ ...cv, experience: cv.experience.filter((_, idx) => idx !== i) });
  const removeReference = (i: number) => setCv({ ...cv, references: cv.references.filter((_, idx) => idx !== i) });

  const updateEducation = (i: number, field: string, value: string) => {
    const edu = [...cv.education];
    (edu[i] as any)[field] = value;
    setCv({ ...cv, education: edu });
  };

  const updateExperience = (i: number, field: string, value: string) => {
    const exp = [...cv.experience];
    (exp[i] as any)[field] = value;
    setCv({ ...cv, experience: exp });
  };

  const updateReference = (i: number, field: string, value: string) => {
    const refs = [...cv.references];
    (refs[i] as any)[field] = value;
    setCv({ ...cv, references: refs });
  };

  const handlePrint = () => {
    setShowPreview(true);
    setTimeout(() => window.print(), 500);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-purple-600 to-indigo-700 text-white py-12 px-4 print:hidden">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">CV Builder</h1>
          <p className="text-purple-200 text-lg">Create a professional CV in minutes</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {prefilled && (
          <div className="bg-primary-50 text-primary-700 px-4 py-3 rounded-lg mb-6 text-sm flex items-center gap-2 print:hidden">
            <Check className="w-4 h-4" /> Pre-filled from your AJIRA SOTIK profile — feel free to edit anything below.
          </div>
        )}
        {/* Template Selection */}
        <div className="flex gap-3 mb-8 print:hidden">
          {TEMPLATES.map((t, i) => (
            <button
              key={t}
              onClick={() => setTemplate(i)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                template === i ? "bg-purple-600 text-white" : "bg-white text-gray-600 border hover:bg-gray-50"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Form */}
          <div className="space-y-6 print:hidden">
            {/* Personal Info */}
            <div className="card">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2"><User className="w-5 h-5 text-purple-600" /> Personal Information</h2>
              <div className="space-y-3">
                <input type="text" className="input-field" placeholder="Full Name" value={cv.fullName} onChange={(e) => setCv({ ...cv, fullName: e.target.value })} />
                <div className="grid grid-cols-2 gap-3">
                  <input type="email" className="input-field" placeholder="Email" value={cv.email} onChange={(e) => setCv({ ...cv, email: e.target.value })} />
                  <input type="tel" className="input-field" placeholder="Phone" value={cv.phone} onChange={(e) => setCv({ ...cv, phone: e.target.value })} />
                </div>
                <input type="text" className="input-field" placeholder="Location (e.g., Sotik, Bomet County)" value={cv.location} onChange={(e) => setCv({ ...cv, location: e.target.value })} />
                <textarea className="input-field" rows={3} placeholder="Professional Summary" value={cv.summary} onChange={(e) => setCv({ ...cv, summary: e.target.value })} />
              </div>
            </div>

            {/* Education */}
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold flex items-center gap-2"><GraduationCap className="w-5 h-5 text-purple-600" /> Education</h2>
                <button onClick={addEducation} className="text-sm text-purple-600 flex items-center gap-1"><Plus className="w-4 h-4" /> Add</button>
              </div>
              {cv.education.map((edu, i) => (
                <div key={i} className="space-y-2 mb-4 pb-4 border-b last:border-0">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">Education #{i + 1}</span>
                    {cv.education.length > 1 && (
                      <button onClick={() => removeEducation(i)} className="text-red-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                    )}
                  </div>
                  <input type="text" className="input-field" placeholder="Institution" value={edu.institution} onChange={(e) => updateEducation(i, "institution", e.target.value)} />
                  <div className="grid grid-cols-2 gap-3">
                    <input type="text" className="input-field" placeholder="Qualification" value={edu.qualification} onChange={(e) => updateEducation(i, "qualification", e.target.value)} />
                    <input type="text" className="input-field" placeholder="Year" value={edu.year} onChange={(e) => updateEducation(i, "year", e.target.value)} />
                  </div>
                </div>
              ))}
            </div>

            {/* Experience */}
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold flex items-center gap-2"><Briefcase className="w-5 h-5 text-purple-600" /> Experience</h2>
                <button onClick={addExperience} className="text-sm text-purple-600 flex items-center gap-1"><Plus className="w-4 h-4" /> Add</button>
              </div>
              {cv.experience.map((exp, i) => (
                <div key={i} className="space-y-2 mb-4 pb-4 border-b last:border-0">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">Experience #{i + 1}</span>
                    {cv.experience.length > 1 && (
                      <button onClick={() => removeExperience(i)} className="text-red-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <input type="text" className="input-field" placeholder="Company" value={exp.company} onChange={(e) => updateExperience(i, "company", e.target.value)} />
                    <input type="text" className="input-field" placeholder="Role" value={exp.role} onChange={(e) => updateExperience(i, "role", e.target.value)} />
                  </div>
                  <input type="text" className="input-field" placeholder="Duration (e.g., Jan 2023 - Present)" value={exp.duration} onChange={(e) => updateExperience(i, "duration", e.target.value)} />
                  <textarea className="input-field" rows={2} placeholder="Description" value={exp.description} onChange={(e) => updateExperience(i, "description", e.target.value)} />
                </div>
              ))}
            </div>

            {/* Skills */}
            <div className="card">
              <h2 className="text-lg font-semibold mb-4">Skills</h2>
              <textarea className="input-field" rows={3} placeholder="List your skills (comma separated)" value={cv.skills} onChange={(e) => setCv({ ...cv, skills: e.target.value })} />
            </div>

            {/* References */}
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">References</h2>
                <button onClick={addReference} className="text-sm text-purple-600 flex items-center gap-1"><Plus className="w-4 h-4" /> Add</button>
              </div>
              {cv.references.map((ref, i) => (
                <div key={i} className="space-y-2 mb-4 pb-4 border-b last:border-0">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">Reference #{i + 1}</span>
                    {cv.references.length > 1 && (
                      <button onClick={() => removeReference(i)} className="text-red-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                    )}
                  </div>
                  <input type="text" className="input-field" placeholder="Name" value={ref.name} onChange={(e) => updateReference(i, "name", e.target.value)} />
                  <div className="grid grid-cols-2 gap-3">
                    <input type="text" className="input-field" placeholder="Title/Position" value={ref.title} onChange={(e) => updateReference(i, "title", e.target.value)} />
                    <input type="text" className="input-field" placeholder="Phone/Email" value={ref.contact} onChange={(e) => updateReference(i, "contact", e.target.value)} />
                  </div>
                </div>
              ))}
            </div>

            <button onClick={handlePrint} className="btn-primary w-full flex items-center justify-center gap-2 py-3">
              <Download className="w-5 h-5" /> Download / Print CV
            </button>
          </div>

          {/* Preview */}
          <div className="card print:shadow-none print:border-0 print:p-0" id="cv-preview">
            <div className="border-b-4 border-primary-600 pb-4 mb-4">
              <h1 className="text-2xl font-bold text-gray-900">{cv.fullName || "Your Name"}</h1>
              <div className="flex flex-wrap gap-3 text-sm text-gray-600 mt-2">
                {cv.email && <span className="flex items-center gap-1"><Mail className="w-3 h-3" /> {cv.email}</span>}
                {cv.phone && <span className="flex items-center gap-1"><Phone className="w-3 h-3" /> {cv.phone}</span>}
                {cv.location && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {cv.location}</span>}
              </div>
            </div>

            {cv.summary && (
              <div className="mb-4">
                <h2 className="text-sm font-bold text-primary-700 uppercase tracking-wide mb-1">Professional Summary</h2>
                <p className="text-sm text-gray-700">{cv.summary}</p>
              </div>
            )}

            {cv.education.some((e) => e.institution) && (
              <div className="mb-4">
                <h2 className="text-sm font-bold text-primary-700 uppercase tracking-wide mb-2">Education</h2>
                {cv.education.filter((e) => e.institution).map((edu, i) => (
                  <div key={i} className="mb-2">
                    <p className="font-medium text-gray-900 text-sm">{edu.qualification}</p>
                    <p className="text-sm text-gray-600">{edu.institution} · {edu.year}</p>
                  </div>
                ))}
              </div>
            )}

            {cv.experience.some((e) => e.company) && (
              <div className="mb-4">
                <h2 className="text-sm font-bold text-primary-700 uppercase tracking-wide mb-2">Experience</h2>
                {cv.experience.filter((e) => e.company).map((exp, i) => (
                  <div key={i} className="mb-3">
                    <p className="font-medium text-gray-900 text-sm">{exp.role}</p>
                    <p className="text-sm text-gray-600">{exp.company} · {exp.duration}</p>
                    {exp.description && <p className="text-sm text-gray-600 mt-1">{exp.description}</p>}
                  </div>
                ))}
              </div>
            )}

            {cv.skills && (
              <div className="mb-4">
                <h2 className="text-sm font-bold text-primary-700 uppercase tracking-wide mb-2">Skills</h2>
                <div className="flex flex-wrap gap-1.5">
                  {cv.skills.split(",").map((skill) => (
                    <span key={skill} className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded">{skill.trim()}</span>
                  ))}
                </div>
              </div>
            )}

            {cv.references.some((r) => r.name) && (
              <div>
                <h2 className="text-sm font-bold text-primary-700 uppercase tracking-wide mb-2">References</h2>
                {cv.references.filter((r) => r.name).map((ref, i) => (
                  <div key={i} className="mb-2">
                    <p className="font-medium text-gray-900 text-sm">{ref.name}</p>
                    <p className="text-sm text-gray-600">{ref.title} · {ref.contact}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

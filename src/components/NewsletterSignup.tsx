"use client";

import { useState } from "react";
import { Send } from "lucide-react";

export default function NewsletterSignup() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    try {
      await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
    } catch { /* ignore */ }
    setSubmitted(true);
    setEmail("");
  };

  return (
    <section className="bg-gray-50 py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-xl text-center">
          <h2 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            Stay Updated
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Subscribe to our newsletter and never miss new job postings,
            training opportunities, and scholarships in Sotik.
          </p>

          {submitted ? (
            <div className="mt-6 rounded-lg bg-primary-50 p-4 text-sm font-medium text-primary-700">
              Thank you for subscribing! We&apos;ll keep you updated.
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="mt-6 flex flex-col gap-3 sm:flex-row"
            >
              <input
                type="email"
                required
                placeholder="Enter your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field flex-1"
              />
              <button
                type="submit"
                className="btn-primary flex items-center justify-center gap-2"
              >
                <Send className="h-4 w-4" />
                Subscribe
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

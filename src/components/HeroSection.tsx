"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowRight, LayoutDashboard } from "lucide-react";

export default function HeroSection() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [role, setRole] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((data) => {
        setIsLoggedIn(data.loggedIn);
        setRole(data.loggedIn ? data.role : null);
      })
      .catch(() => {})
      .finally(() => setChecked(true));
  }, []);

  const dashboardHref =
    role === "ADMIN" ? "/admin" : role === "MANAGER" ? "/manager" : "/dashboard";

  return (
    <section className="bg-gradient-to-br from-primary-600 to-secondary-700">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-24 lg:px-8 lg:py-32">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
            Sotik Youth Skills Registry
          </h1>
          <p className="mt-4 sm:mt-6 text-base leading-relaxed text-primary-100 sm:text-xl">
            Register your skills, qualifications, and professional details.
            Connect with opportunities in Sotik Sub-County.
          </p>
          {checked && (
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              {isLoggedIn ? (
                <Link
                  href={dashboardHref}
                  className="btn-primary inline-flex items-center gap-2 px-8 py-3.5 text-lg"
                >
                  <LayoutDashboard className="h-5 w-5" />
                  Go to Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    href="/auth/register"
                    className="btn-primary inline-flex items-center gap-2 px-8 py-3.5 text-lg"
                  >
                    Register Now
                    <ArrowRight className="h-5 w-5" />
                  </Link>
                  <Link
                    href="/auth/login"
                    className="inline-flex items-center gap-2 rounded-lg border-2 border-white px-8 py-3.5 text-lg font-medium text-white transition-all duration-200 hover:bg-white hover:text-primary-700"
                  >
                    Login
                  </Link>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

import Link from "next/link";
import { ArrowRight } from "lucide-react";

const stats = [
  { value: "2,500+", label: "Youth Registered" },
  { value: "500+", label: "Jobs Posted" },
  { value: "100+", label: "Training Programs" },
  { value: "50+", label: "Employers" },
];

export default function HeroSection() {
  return (
    <section className="bg-gradient-to-br from-primary-600 to-secondary-700">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8 lg:py-32">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
            Connecting Sotik Youth to Opportunity
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-primary-100 sm:text-xl">
            Register your skills, find jobs, access training, and unlock your
            potential with Kenya&apos;s leading youth opportunity platform.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              href="/auth/register"
              className="btn-primary inline-flex items-center gap-2 px-8 py-3.5 text-lg"
            >
              Register Now
              <ArrowRight className="h-5 w-5" />
            </Link>
            <Link
              href="/jobs"
              className="inline-flex items-center gap-2 rounded-lg border-2 border-white px-8 py-3.5 text-lg font-medium text-white transition-all duration-200 hover:bg-white hover:text-primary-700"
            >
              Browse Jobs
            </Link>
          </div>
        </div>

        {/* Stats Bar */}
        <div className="mx-auto mt-16 grid max-w-4xl grid-cols-2 gap-4 sm:mt-20 lg:grid-cols-4 lg:gap-8">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl bg-white/10 px-4 py-5 text-center backdrop-blur-sm"
            >
              <p className="text-3xl font-bold text-white">{stat.value}</p>
              <p className="mt-1 text-sm text-primary-100">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function CTASection() {
  return (
    <section className="bg-gradient-to-br from-secondary-600 to-secondary-800">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-bold text-white sm:text-4xl">
            Ready to Register?
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-secondary-100">
            Create your account today, upload your qualifications, and get noticed
            for opportunities in Sotik Sub-County.
          </p>
          <div className="mt-8">
            <Link
              href="/auth/register"
              className="inline-flex items-center gap-2 rounded-lg bg-white px-8 py-3.5 text-lg font-semibold text-secondary-700 transition-all duration-200 hover:bg-gray-100 hover:shadow-lg"
            >
              Create Your Account
              <ArrowRight className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

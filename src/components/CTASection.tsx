import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function CTASection() {
  return (
    <section className="bg-gradient-to-br from-secondary-600 to-secondary-800">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-bold text-white sm:text-4xl">
            Ready to Start Your Journey?
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-secondary-100">
            Whether you&apos;re a young person looking for opportunities or an
            employer seeking talent, AJIRA SOTIK is your gateway to success in
            Sotik Sub-County.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              href="/auth/register"
              className="inline-flex items-center gap-2 rounded-lg bg-white px-8 py-3.5 text-lg font-semibold text-secondary-700 transition-all duration-200 hover:bg-gray-100 hover:shadow-lg"
            >
              Register as Youth
              <ArrowRight className="h-5 w-5" />
            </Link>
            <Link
              href="/auth/register/employer"
              className="inline-flex items-center gap-2 rounded-lg border-2 border-white px-8 py-3.5 text-lg font-medium text-white transition-all duration-200 hover:bg-white hover:text-secondary-700"
            >
              Register as Employer
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

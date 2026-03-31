import HeroSection from "@/components/HeroSection";
import StatsSection from "@/components/StatsSection";
import FeaturesSection from "@/components/FeaturesSection";
import LatestOpportunities from "@/components/LatestOpportunities";
import TestimonialSection from "@/components/TestimonialSection";
import CTASection from "@/components/CTASection";
import NewsletterSignup from "@/components/NewsletterSignup";

export default function Home() {
  return (
    <>
      <HeroSection />
      <StatsSection />
      <FeaturesSection />

      {/* Latest Opportunities */}
      <section className="py-16 md:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="section-title">Latest Opportunities</h2>
            <p className="section-subtitle max-w-2xl mx-auto">
              Explore the newest jobs, training programs, and grants available in
              Sotik Constituency.
            </p>
          </div>

          <LatestOpportunities />
        </div>
      </section>

      <TestimonialSection />
      <CTASection />

      {/* Newsletter */}
      <section className="py-16 md:py-20 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <NewsletterSignup />
        </div>
      </section>
    </>
  );
}

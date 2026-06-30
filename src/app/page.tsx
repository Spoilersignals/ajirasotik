import HeroSection from "@/components/HeroSection";
import StatsSection from "@/components/StatsSection";
import FeaturesSection from "@/components/FeaturesSection";
import LatestOpportunities from "@/components/LatestOpportunities";
import TestimonialSection from "@/components/TestimonialSection";
import CTASection from "@/components/CTASection";

export default function Home() {
  return (
    <>
      <HeroSection />
      <StatsSection />
      <section className="bg-gray-50 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <h2 className="section-title">Latest Opportunities &amp; Announcements</h2>
            <p className="section-subtitle">See what's new from AJIRA SOTIK — no account needed to browse</p>
          </div>
          <LatestOpportunities />
        </div>
      </section>
      <FeaturesSection />
      <TestimonialSection />
      <CTASection />
    </>
  );
}

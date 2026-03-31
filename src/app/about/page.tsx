import Link from "next/link";
import {
  Briefcase, GraduationCap, Users, MapPin, Target,
  Heart, Globe, ArrowRight, CheckCircle, Shield,
} from "lucide-react";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero */}
      <div className="bg-gradient-to-r from-primary-700 to-secondary-700 text-white py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h4 className="text-4xl md:text-5xl font-bold mb-4">About AJIRA SOTIK</h4>
          <p className="text-xl text-white/80 max-w-2xl mx-auto">
            Connecting Sotik Youth to Opportunity — A digital platform empowering young people in Sotik Constituency, Kenya.
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-12">
        {/* Mission */}
        <section className="mb-16">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <div className="flex items-center gap-2 text-primary-600 mb-3">
                <Target className="w-6 h-6" />
                <h2 className="text-2xl font-bold">Our Mission</h2>
              </div>
              <p className="text-gray-700 leading-relaxed">
                AJIRA SOTIK exists to solve youth unemployment in Sotik Constituency by creating a central digital hub that connects young people with jobs, training programs, scholarships, entrepreneurship resources, and freelance opportunities.
              </p>
            </div>
            <div>
              <div className="flex items-center gap-2 text-secondary-600 mb-3">
                <Heart className="w-6 h-6" />
                <h2 className="text-2xl font-bold">Our Vision</h2>
              </div>
              <p className="text-gray-700 leading-relaxed">
                A Sotik where every young person has access to opportunities that match their skills and ambitions. We envision expanding this model across Bomet County, Rift Valley, and eventually all of Kenya.
              </p>
            </div>
          </div>
        </section>

        {/* What We Do */}
        <section className="mb-16">
          <h2 className="section-title mb-8 text-center">What We Do</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: Briefcase, title: "Job Matching", desc: "We connect youth with employers posting jobs in Sotik and beyond." },
              { icon: GraduationCap, title: "Skills Training", desc: "We list training programs, digital courses, and workshops for skill development." },
              { icon: Users, title: "Talent Database", desc: "Employers can search our database of skilled youth by ward, skills, and education." },
              { icon: Globe, title: "Freelancing", desc: "We educate youth on earning online through global freelance platforms." },
              { icon: Shield, title: "Verified Skills", desc: "Our badge system verifies youth credentials for employer trust." },
              { icon: MapPin, title: "Local Focus", desc: "We serve all 5 wards: Ndanai/Abosi, Chemagel, Kipsonoi, Kapletundo, Rongena/Manaret." },
            ].map((item) => (
              <div key={item.title} className="card text-center">
                <item.icon className="w-10 h-10 text-primary-600 mx-auto mb-3" />
                <h3 className="font-bold text-gray-900">{item.title}</h3>
                <p className="text-sm text-gray-600 mt-2">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Wards */}
        <section className="mb-16">
          <h2 className="section-title mb-2 text-center">Wards We Serve</h2>
          <p className="section-subtitle text-center mb-8">Sotik Constituency, Bomet County</p>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {["Ndanai / Abosi", "Chemagel", "Kipsonoi", "Kapletundo", "Rongena / Manaret"].map((ward) => (
              <div key={ward} className="card text-center py-8">
                <MapPin className="w-6 h-6 text-primary-600 mx-auto mb-2" />
                <p className="font-medium text-gray-900 text-sm">{ward}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Ambassador Program */}
        <section className="bg-gradient-to-r from-primary-600 to-primary-800 rounded-2xl p-8 md:p-12 text-white mb-16">
          <h2 className="text-2xl font-bold mb-4">Youth Ambassador Program</h2>
          <p className="text-primary-100 mb-6">
            Become an AJIRA SOTIK Ambassador and help transform your community. Ambassadors help register youth, promote the platform, and share opportunities.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {[
              "Help register youth in your ward",
              "Share opportunities with your network",
              "Earn recognition and rewards",
            ].map((item) => (
              <div key={item} className="flex items-start gap-2">
                <CheckCircle className="w-5 h-5 text-primary-300 mt-0.5 flex-shrink-0" />
                <span className="text-primary-100">{item}</span>
              </div>
            ))}
          </div>
          <Link href="/auth/register" className="inline-flex items-center gap-2 bg-white text-primary-700 font-semibold px-6 py-3 rounded-lg hover:bg-primary-50 transition">
            Join the Program <ArrowRight className="w-4 h-4" />
          </Link>
        </section>

        {/* Future */}
        <section className="text-center">
          <Globe className="w-12 h-12 text-secondary-600 mx-auto mb-4" />
          <h2 className="section-title mb-2">Future Expansion</h2>
          <p className="text-gray-600 max-w-xl mx-auto">
            AJIRA SOTIK is designed to scale. Our next phases include <strong>Ajira Bomet</strong>, <strong>Ajira Rift Valley</strong>, and ultimately <strong>Ajira Kenya</strong> — connecting youth across the nation to opportunity.
          </p>
        </section>
      </div>
    </div>
  );
}

import {
  Briefcase,
  GraduationCap,
  Award,
  Laptop,
  FileText,
  Users,
  MessageSquare,
  Rocket,
} from "lucide-react";

const features = [
  {
    icon: Briefcase,
    title: "Job Matching",
    description:
      "Get matched to opportunities based on your skills, experience, and location within Sotik Sub-County.",
  },
  {
    icon: GraduationCap,
    title: "Skills Training",
    description:
      "Access free and affordable training programs to build in-demand skills for the modern job market.",
  },
  {
    icon: Award,
    title: "Scholarships",
    description:
      "Discover scholarship opportunities for further education and professional development.",
  },
  {
    icon: Laptop,
    title: "Freelancing",
    description:
      "Connect with clients and earn from your skills through our freelancing marketplace.",
  },
  {
    icon: FileText,
    title: "CV Builder",
    description:
      "Create a professional CV in minutes using our easy-to-use builder tailored for local opportunities.",
  },
  {
    icon: Users,
    title: "Mentorship",
    description:
      "Get guidance from experienced professionals and community leaders in your field.",
  },
  {
    icon: MessageSquare,
    title: "Community Forum",
    description:
      "Join discussions, share ideas, and network with other youth and employers in Sotik.",
  },
  {
    icon: Rocket,
    title: "Startup Hub",
    description:
      "Launch your business with resources, funding connections, and entrepreneurship support.",
  },
];

export default function FeaturesSection() {
  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <h2 className="section-title">Everything You Need to Succeed</h2>
          <p className="section-subtitle mx-auto max-w-2xl">
            Our platform brings together all the tools and resources Sotik youth
            need to find opportunities and build their careers.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="card group cursor-pointer text-center hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-primary-50 text-primary-600 transition-colors group-hover:bg-primary-600 group-hover:text-white">
                <feature.icon className="h-7 w-7" />
              </div>
              <h3 className="mb-2 text-lg font-semibold text-gray-900">
                {feature.title}
              </h3>
              <p className="text-sm leading-relaxed text-gray-600">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

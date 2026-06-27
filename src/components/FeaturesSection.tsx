import { UserPlus, Award, FileText, MapPin } from "lucide-react";

const features = [
  {
    icon: UserPlus,
    title: "Create Your Profile",
    description: "Register with your personal details, profession, and skills to join the Sotik youth registry.",
  },
  {
    icon: Award,
    title: "Upload Qualifications",
    description: "Add your certificates, diplomas, and other qualifications. Upload as many as you have.",
  },
  {
    icon: FileText,
    title: "Showcase Your Skills",
    description: "List your professional skills, work experience, and education to stand out.",
  },
  {
    icon: MapPin,
    title: "Ward-Based Registry",
    description: "Get registered under your ward in Sotik Sub-County for targeted opportunities.",
  },
];

export default function FeaturesSection() {
  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <h2 className="section-title">How It Works</h2>
          <p className="section-subtitle mx-auto max-w-2xl">
            Join the Sotik youth skills registry in a few simple steps.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <div key={feature.title} className="card group cursor-pointer text-center hover:-translate-y-1 hover:shadow-lg">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-primary-50 text-primary-600 transition-colors group-hover:bg-primary-600 group-hover:text-white">
                <feature.icon className="h-7 w-7" />
              </div>
              <h3 className="mb-2 text-lg font-semibold text-gray-900">{feature.title}</h3>
              <p className="text-sm leading-relaxed text-gray-600">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

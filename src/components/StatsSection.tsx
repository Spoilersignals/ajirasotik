import { Users, Briefcase, GraduationCap, Building2 } from "lucide-react";

const stats = [
  {
    icon: Users,
    value: "2,500+",
    label: "Registered Youth",
  },
  {
    icon: Briefcase,
    value: "500+",
    label: "Jobs Available",
  },
  {
    icon: GraduationCap,
    value: "100+",
    label: "Training Programs",
  },
  {
    icon: Building2,
    value: "50+",
    label: "Employers",
  },
];

export default function StatsSection() {
  return (
    <section className="bg-gradient-to-r from-primary-600 to-primary-700">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-6 lg:grid-cols-4 lg:gap-8">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="flex flex-col items-center text-center"
            >
              <div className="mb-3 rounded-full bg-white/15 p-4">
                <stat.icon className="h-8 w-8 text-white" />
              </div>
              <p className="text-3xl font-bold text-white sm:text-4xl">
                {stat.value}
              </p>
              <p className="mt-1 text-sm font-medium text-primary-100">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

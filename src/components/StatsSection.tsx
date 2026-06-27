import { Users, Award, MapPin, UserCheck } from "lucide-react";

const stats = [
  { icon: Users, value: "Register", label: "Create Your Account" },
  { icon: Award, value: "Upload", label: "Add Qualifications" },
  { icon: MapPin, value: "5 Wards", label: "Sotik Sub-County" },
  { icon: UserCheck, value: "Get Noticed", label: "By Opportunities" },
];

export default function StatsSection() {
  return (
    <section className="bg-gradient-to-r from-primary-600 to-primary-700">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-6 lg:grid-cols-4 lg:gap-8">
          {stats.map((stat) => (
            <div key={stat.label} className="flex flex-col items-center text-center">
              <div className="mb-3 rounded-full bg-white/15 p-4">
                <stat.icon className="h-8 w-8 text-white" />
              </div>
              <p className="text-2xl font-bold text-white sm:text-3xl">{stat.value}</p>
              <p className="mt-1 text-sm font-medium text-primary-100">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

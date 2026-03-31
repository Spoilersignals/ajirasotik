import { Quote } from "lucide-react";
import { getInitials } from "@/lib/utils";

interface Testimonial {
  name: string;
  ward: string;
  quote: string;
  role: string;
}

const testimonials: Testimonial[] = [
  {
    name: "Jane Chepkorir",
    ward: "Ndanai / Abosi",
    quote:
      "AJIRA SOTIK helped me find a teaching internship right in my community. I never thought opportunities like this existed so close to home.",
    role: "Teaching Intern",
  },
  {
    name: "Brian Kiprop",
    ward: "Chemagel",
    quote:
      "Through the skills training program, I learned web development and now earn a living freelancing online. This platform changed my life.",
    role: "Freelance Developer",
  },
  {
    name: "Faith Jepchirchir",
    ward: "Kipsonoi",
    quote:
      "I received a scholarship notification through AJIRA SOTIK and I'm now pursuing a diploma in nursing. I'm grateful for this platform.",
    role: "Nursing Student",
  },
];

export default function TestimonialSection() {
  return (
    <section className="bg-gray-50 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <h2 className="section-title">Success Stories</h2>
          <p className="section-subtitle mx-auto max-w-2xl">
            Hear from young people in Sotik who have transformed their lives
            through our platform.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {testimonials.map((testimonial) => (
            <div key={testimonial.name} className="card relative">
              <Quote className="mb-4 h-8 w-8 text-primary-200" />
              <p className="mb-6 text-sm leading-relaxed text-gray-600">
                &ldquo;{testimonial.quote}&rdquo;
              </p>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-600 text-sm font-bold text-white">
                  {getInitials(testimonial.name)}
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">
                    {testimonial.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {testimonial.role} &middot; {testimonial.ward}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

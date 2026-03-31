import Link from "next/link";
import {
  Lightbulb, Rocket, TrendingUp, DollarSign,
  Sprout, Laptop, ShoppingBag, ArrowRight, CheckCircle,
} from "lucide-react";

const RESOURCES = [
  {
    title: "Starting a Business",
    icon: Rocket,
    description: "Learn the fundamentals of starting and running a successful business in Kenya.",
    items: [
      "Business registration process in Kenya",
      "Creating a business plan",
      "Market research techniques",
      "Budgeting and financial management",
      "Legal requirements and permits",
    ],
  },
  {
    title: "Agribusiness Opportunities",
    icon: Sprout,
    description: "Explore profitable agricultural business ideas suited for Sotik Constituency.",
    items: [
      "Tea farming and value addition",
      "Dairy farming and milk processing",
      "Poultry farming",
      "Horticulture and greenhouse farming",
      "Agricultural supply and distribution",
    ],
  },
  {
    title: "Digital Businesses",
    icon: Laptop,
    description: "Start an online business with minimal capital using digital tools.",
    items: [
      "E-commerce and online selling",
      "Social media management agency",
      "Content creation and blogging",
      "Digital marketing consultancy",
      "Mobile app development",
    ],
  },
  {
    title: "Youth Enterprise Funding",
    icon: DollarSign,
    description: "Access funding opportunities for young entrepreneurs in Kenya.",
    items: [
      "Youth Enterprise Development Fund",
      "Uwezo Fund",
      "Women Enterprise Fund",
      "County Government youth grants",
      "NGO startup grants",
    ],
  },
];

const BUSINESS_IDEAS = [
  { name: "Mobile Money Agent", investment: "KSh 20,000 - 50,000", potential: "KSh 15,000 - 40,000/month" },
  { name: "Poultry Farming", investment: "KSh 30,000 - 100,000", potential: "KSh 20,000 - 60,000/month" },
  { name: "Boda Boda Business", investment: "KSh 80,000 - 150,000", potential: "KSh 500 - 1,500/day" },
  { name: "Cyber Café / ICT Hub", investment: "KSh 100,000 - 300,000", potential: "KSh 30,000 - 80,000/month" },
  { name: "Vegetable Farming", investment: "KSh 10,000 - 50,000", potential: "KSh 15,000 - 50,000/month" },
  { name: "Freelance Design Agency", investment: "KSh 5,000 - 20,000", potential: "KSh 20,000 - 100,000/month" },
];

export default function EntrepreneurshipPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-primary-600 to-emerald-700 text-white py-16 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <Lightbulb className="w-16 h-16 mx-auto mb-4 opacity-80" />
          <h1 className="text-3xl md:text-4xl font-bold mb-3">Entrepreneurship Hub</h1>
          <p className="text-primary-100 text-lg max-w-2xl mx-auto">
            Start your own business, access funding, and join Sotik&apos;s growing entrepreneurial community.
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-12">
        {/* Resources */}
        <section className="mb-16">
          <h2 className="section-title mb-8">Business Resources</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {RESOURCES.map((r) => (
              <div key={r.title} className="card">
                <r.icon className="w-10 h-10 text-primary-600 mb-3" />
                <h3 className="text-xl font-bold text-gray-900">{r.title}</h3>
                <p className="text-gray-600 mt-2">{r.description}</p>
                <ul className="mt-4 space-y-2">
                  {r.items.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-sm text-gray-700">
                      <CheckCircle className="w-4 h-4 text-primary-500 mt-0.5 flex-shrink-0" /> {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Business Ideas */}
        <section className="mb-16">
          <h2 className="section-title mb-2">Business Ideas for Sotik Youth</h2>
          <p className="section-subtitle mb-8">Profitable businesses you can start today</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {BUSINESS_IDEAS.map((b) => (
              <div key={b.name} className="card bg-gradient-to-br from-white to-primary-50">
                <ShoppingBag className="w-8 h-8 text-primary-600 mb-3" />
                <h3 className="text-lg font-bold text-gray-900">{b.name}</h3>
                <div className="mt-3 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Investment:</span>
                    <span className="font-medium text-gray-900">{b.investment}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Potential:</span>
                    <span className="font-medium text-primary-600">{b.potential}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Startup Incubator CTA */}
        <section className="bg-gradient-to-r from-secondary-600 to-secondary-800 rounded-2xl p-8 md:p-12 text-white text-center mb-16">
          <Rocket className="w-12 h-12 mx-auto mb-4 opacity-80" />
          <h2 className="text-2xl md:text-3xl font-bold mb-3">Youth Startup Incubator</h2>
          <p className="text-secondary-100 max-w-xl mx-auto mb-6">
            Have a business idea? Submit it to our incubator program for mentorship, funding connections, and innovation competitions.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/startups" className="inline-flex items-center gap-2 bg-white text-secondary-700 font-semibold px-6 py-3 rounded-lg hover:bg-secondary-50 transition">
              Submit Your Idea <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/mentorship" className="inline-flex items-center gap-2 border-2 border-white text-white font-semibold px-6 py-3 rounded-lg hover:bg-white/10 transition">
              Find a Mentor <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}

import Link from "next/link";
import {
  Globe, Laptop, DollarSign, BookOpen, ExternalLink,
  ArrowRight, CheckCircle, Lightbulb, TrendingUp,
} from "lucide-react";

const PLATFORMS = [
  {
    name: "Upwork",
    url: "https://www.upwork.com",
    description: "The world's largest freelancing platform. Find writing, design, development, and marketing gigs.",
    categories: ["Writing", "Web Dev", "Design", "Marketing", "Data Entry"],
    color: "bg-green-50 border-green-200",
  },
  {
    name: "Fiverr",
    url: "https://www.fiverr.com",
    description: "Sell your services starting from $5. Great for graphic design, video editing, and voice-overs.",
    categories: ["Graphic Design", "Video Editing", "Voice Over", "Writing", "Translation"],
    color: "bg-emerald-50 border-emerald-200",
  },
  {
    name: "Remotasks",
    url: "https://www.remotasks.com",
    description: "AI training tasks you can do from your phone. Perfect for beginners, no special skills needed.",
    categories: ["AI Training", "Data Labeling", "Transcription", "Image Annotation"],
    color: "bg-blue-50 border-blue-200",
  },
  {
    name: "Freelancer",
    url: "https://www.freelancer.com",
    description: "Bid on projects and compete with freelancers worldwide. Wide variety of job categories.",
    categories: ["Web Dev", "Mobile Apps", "Design", "Writing", "Data Entry"],
    color: "bg-cyan-50 border-cyan-200",
  },
];

const GUIDES = [
  {
    title: "Creating Your Freelance Profile",
    description: "Step-by-step guide to building a winning profile on platforms like Upwork and Fiverr.",
    icon: Laptop,
    tips: [
      "Use a professional photo",
      "Write a compelling bio highlighting your skills",
      "Start with competitive rates to build reviews",
      "Showcase relevant portfolio items",
    ],
  },
  {
    title: "Finding Freelance Jobs",
    description: "Learn how to search, bid, and win projects that match your skills.",
    icon: Globe,
    tips: [
      "Search for jobs matching your skills daily",
      "Write personalized proposals for each job",
      "Start with small projects to build reputation",
      "Specialize in a niche for higher rates",
    ],
  },
  {
    title: "Getting Paid",
    description: "Understanding payment methods available for Kenyan freelancers.",
    icon: DollarSign,
    tips: [
      "Set up M-Pesa for local withdrawals",
      "Use Payoneer for international payments",
      "PayPal works for some platforms",
      "Keep records for tax purposes",
    ],
  },
];

const DIGITAL_SKILLS = [
  { name: "Digital Marketing", description: "Learn SEO, social media marketing, Google Ads, and content marketing.", link: "https://learndigital.withgoogle.com" },
  { name: "Graphic Design", description: "Master Canva, Adobe Illustrator, and Photoshop for design work.", link: "https://www.canva.com/designschool" },
  { name: "Video Editing", description: "Learn video production using CapCut, DaVinci Resolve, and Premiere Pro.", link: "https://www.youtube.com" },
  { name: "Web Development", description: "Build websites with HTML, CSS, JavaScript, and modern frameworks.", link: "https://www.freecodecamp.org" },
  { name: "AI Tools", description: "Learn to use ChatGPT, Midjourney, and other AI tools for productivity.", link: "https://www.coursera.org" },
  { name: "Content Writing", description: "Master blog writing, copywriting, and technical writing for clients.", link: "https://www.hubspot.com/resources" },
];

export default function FreelancingPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-700 text-white py-16 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <Laptop className="w-16 h-16 mx-auto mb-4 opacity-80" />
          <h1 className="text-3xl md:text-4xl font-bold mb-3">Freelancing & Online Work</h1>
          <p className="text-purple-200 text-lg max-w-2xl mx-auto">
            Learn how to earn money online through global freelance platforms. Work from anywhere in Sotik and get paid in KES.
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-12">
        {/* Platforms */}
        <section className="mb-16">
          <h2 className="section-title mb-2">Freelance Platforms</h2>
          <p className="section-subtitle mb-8">Start earning on these trusted global platforms</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {PLATFORMS.map((p) => (
              <div key={p.name} className={`card border-2 ${p.color}`}>
                <h3 className="text-xl font-bold text-gray-900">{p.name}</h3>
                <p className="text-gray-600 mt-2">{p.description}</p>
                <div className="flex flex-wrap gap-2 mt-3">
                  {p.categories.map((c) => (
                    <span key={c} className="bg-white text-gray-600 text-xs px-2 py-1 rounded border">{c}</span>
                  ))}
                </div>
                <a href={p.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary-600 font-medium mt-4 hover:underline">
                  Visit {p.name} <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            ))}
          </div>
        </section>

        {/* Guides */}
        <section className="mb-16">
          <h2 className="section-title mb-2">Getting Started Guides</h2>
          <p className="section-subtitle mb-8">Step-by-step guidance for freelancing success</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {GUIDES.map((g) => (
              <div key={g.title} className="card">
                <g.icon className="w-10 h-10 text-primary-600 mb-3" />
                <h3 className="text-lg font-bold text-gray-900">{g.title}</h3>
                <p className="text-sm text-gray-600 mt-2">{g.description}</p>
                <ul className="mt-4 space-y-2">
                  {g.tips.map((tip) => (
                    <li key={tip} className="flex items-start gap-2 text-sm text-gray-700">
                      <CheckCircle className="w-4 h-4 text-primary-500 mt-0.5 flex-shrink-0" />
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Digital Skills */}
        <section className="mb-16">
          <h2 className="section-title mb-2">Digital Skills Learning Hub</h2>
          <p className="section-subtitle mb-8">Free and affordable courses to build your online career</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {DIGITAL_SKILLS.map((s) => (
              <div key={s.name} className="card">
                <BookOpen className="w-8 h-8 text-secondary-600 mb-3" />
                <h3 className="text-lg font-semibold text-gray-900">{s.name}</h3>
                <p className="text-sm text-gray-600 mt-2">{s.description}</p>
                <a href={s.link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-secondary-600 font-medium mt-4 text-sm hover:underline">
                  Start Learning <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="bg-gradient-to-r from-primary-600 to-primary-800 rounded-2xl p-8 md:p-12 text-white text-center">
          <Lightbulb className="w-12 h-12 mx-auto mb-4 opacity-80" />
          <h2 className="text-2xl md:text-3xl font-bold mb-3">Ready to Start Earning Online?</h2>
          <p className="text-primary-100 max-w-xl mx-auto mb-6">
            Register on AJIRA SOTIK to get personalized freelancing opportunities and digital skills training alerts.
          </p>
          <Link href="/auth/register" className="inline-flex items-center gap-2 bg-white text-primary-700 font-semibold px-6 py-3 rounded-lg hover:bg-primary-50 transition">
            Register Now <ArrowRight className="w-4 h-4" />
          </Link>
        </section>
      </div>
    </div>
  );
}

import Link from "next/link";
import { Briefcase, Mail, Phone, MapPin, Facebook, Twitter, MessageCircle } from "lucide-react";

const quickLinks = [
  { href: "/jobs", label: "Jobs" },
  { href: "/training", label: "Training" },
  { href: "/scholarships", label: "Scholarships" },
  { href: "/freelancing", label: "Freelancing" },
  { href: "/forum", label: "Forum" },
];

const resources = [
  { href: "/cv-builder", label: "CV Builder" },
  { href: "/mentorship", label: "Mentorship" },
  { href: "/startups", label: "Startup Hub" },
  { href: "/training", label: "Digital Skills" },
  { href: "/success-stories", label: "Success Stories" },
];

const socialLinks = [
  { href: "https://facebook.com/ajirasotik", icon: Facebook, label: "Facebook" },
  { href: "https://twitter.com/ajirasotik", icon: Twitter, label: "Twitter/X" },
  { href: "https://tiktok.com/@ajirasotik", icon: MessageCircle, label: "TikTok" },
  { href: "https://whatsapp.com/channel/0029VbCQNcS23n3okbz0rW0N", icon: MessageCircle, label: "WhatsApp" },
];

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* About */}
          <div>
            <Link href="/" className="mb-4 flex items-center gap-2">
              <Briefcase className="h-6 w-6 text-primary-400" />
              <span className="text-lg font-bold text-primary-400">
                AJIRA SOTIK
              </span>
            </Link>
            <p className="mb-2 text-sm font-semibold text-gray-300">
              Connecting Sotik Youth to Opportunity
            </p>
            <p className="text-sm text-gray-400">
              Empowering the youth of Sotik Sub-County with access to jobs,
              training, scholarships, and entrepreneurship resources for a
              brighter future.
            </p>
            <div className="mt-4 flex gap-3">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full bg-gray-800 p-2 text-gray-400 transition-colors hover:bg-primary-600 hover:text-white"
                  aria-label={social.label}
                >
                  <social.icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-gray-300">
              Quick Links
            </h3>
            <ul className="space-y-2">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-gray-400 transition-colors hover:text-primary-400"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-gray-300">
              Resources
            </h3>
            <ul className="space-y-2">
              {resources.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-gray-400 transition-colors hover:text-primary-400"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-gray-300">
              Contact
            </h3>
            <ul className="space-y-3">
              <li className="flex items-start gap-2">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-primary-400" />
                <a
                  href="mailto:ajirasotik@gmail.com"
                  className="text-sm text-gray-400 transition-colors hover:text-primary-400"
                >
                  ajirasotik@gmail.com
                </a>
              </li>
              <li className="flex items-start gap-2">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-primary-400" />
                <a
                  href="tel:+254790729555"
                  className="text-sm text-gray-400 transition-colors hover:text-primary-400"
                >
                  +254 790 729 555
                </a>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary-400" />
                <span className="text-sm text-gray-400">
                  Sotik, Bomet County
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-gray-800">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 sm:flex-row sm:px-6 lg:px-8">
          <p className="text-xs text-gray-500">
            &copy; {new Date().getFullYear()} AJIRA SOTIK. All rights reserved.
          </p>
          <div className="flex gap-4">
            <Link
              href="/privacy"
              className="text-xs text-gray-500 transition-colors hover:text-gray-300"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className="text-xs text-gray-500 transition-colors hover:text-gray-300"
            >
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

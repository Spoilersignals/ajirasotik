import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "AJIRA SOTIK - Sotik Youth Skills Registry",
  description:
    "Register your skills, qualifications, and professional details. A digital platform for Sotik Sub-County youth to create profiles and showcase their expertise.",
  keywords: "youth registry, Sotik, Kenya, skills, qualifications, professions",
  manifest: "/manifest.json",
  themeColor: "#0d9488",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "AJIRA SOTIK",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}

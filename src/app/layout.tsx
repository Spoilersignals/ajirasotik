import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "AJIRA SOTIK - Connecting Sotik Youth to Opportunity",
  description:
    "A digital platform connecting young people in Sotik Constituency, Kenya with jobs, training programs, scholarships, entrepreneurship resources, and freelance opportunities.",
  keywords: "jobs, youth employment, Sotik, Kenya, training, scholarships, freelancing",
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

import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { hashPassword } from "@/lib/auth";

export async function POST() {
  try {
    // Create default admin
    const existingAdmin = await db.admin.findUnique({ where: { email: "admin@ajirasotik.co.ke" } });
    if (!existingAdmin) {
      await db.admin.create({
        data: {
          email: "admin@ajirasotik.co.ke",
          password: await hashPassword("Frank2026@ajira"),
          fullName: "AJIRA SOTIK Admin",
        },
      });
    }

    // Create default manager
    const existingManager = await db.admin.findFirst({ where: { role: "MANAGER" } });
    if (!existingManager) {
      await db.admin.create({
        data: {
          email: "manager@ajirasotik.co.ke",
          password: await hashPassword("Frank2026@ajira"),
          fullName: "AJIRA SOTIK Manager",
          role: "MANAGER",
        },
      });
    }

    // Create sample data
    const existingEmployer = await db.employer.findUnique({ where: { email: "employer@example.com" } });
    if (!existingEmployer) {
      const employer = await db.employer.create({
        data: {
          companyName: "Sotik Tea Company",
          email: "employer@example.com",
          phone: "0700111222",
          password: await hashPassword("employer123"),
          description: "Leading tea plantation in Sotik with over 500 acres of tea farms.",
          ward: "Ndanai / Abosi",
          location: "Ndanai",
          isVerified: true,
          isApproved: true,
        },
      });

      // Sample jobs
      const jobs = [
        { title: "Farm Manager - Tea Plantation", description: "Manage daily operations of a 200-acre tea plantation. Supervise workers, coordinate harvesting schedules, and ensure quality standards.", type: "FULL_TIME", requiredSkills: "Agriculture,Management,Team Leadership", educationRequirement: "Diploma", location: "Ndanai", ward: "Ndanai / Abosi", salary: "KSh 35,000/month" },
        { title: "Digital Marketing Intern", description: "Learn and execute digital marketing campaigns for our tea brand. Social media management, content creation, and email marketing.", type: "INTERNSHIP", requiredSkills: "Digital Marketing,Social Media,Content Writing", educationRequirement: "Certificate", location: "Chemagel", ward: "Chemagel", salary: "KSh 15,000/month" },
        { title: "Electrical Technician", description: "Maintain and repair electrical systems in tea processing factory. Must have valid KPLC license.", type: "FULL_TIME", requiredSkills: "Electrical,Maintenance,Troubleshooting", educationRequirement: "Certificate", location: "Kipsonoi", ward: "Kipsonoi", salary: "KSh 1,500/day" },
        { title: "Agricultural Extension Officer", description: "Provide technical support to outgrower tea farmers. Train farmers on best practices and quality standards.", type: "FULL_TIME", requiredSkills: "Agriculture,Training,Communication", educationRequirement: "Degree", location: "Rongena", ward: "Rongena / Manaret", salary: "KSh 45,000/month" },
        { title: "ICT Support Technician", description: "Provide IT support for the company. Computer repairs, network maintenance, and software installation.", type: "PART_TIME", requiredSkills: "ICT,Networking,Computer Repair", educationRequirement: "Certificate", location: "Sotik Town", ward: "Kapletundo", salary: "KSh 25,000/month" },
        { title: "Accounts Clerk", description: "Handle daily bookkeeping, invoicing, and financial records for the tea company.", type: "FULL_TIME", requiredSkills: "Accounting,Excel,QuickBooks", educationRequirement: "Diploma", location: "Ndanai", ward: "Ndanai / Abosi", salary: "KSh 30,000/month" },
      ];

      for (const job of jobs) {
        await db.job.create({
          data: { ...job, employerId: employer.id, isApproved: true, isActive: true },
        });
      }
    }

    // Sample casual jobs
    const casualCount = await db.casualJob.count();
    if (casualCount === 0) {
      const casualJobs = [
        { title: "Tea Farm Harvesting Workers", description: "Need 5 workers for tea harvesting. Must be available for a full week.", category: "Farm Work", location: "Ndanai", ward: "Ndanai / Abosi", pay: "KSh 800/day", workersNeeded: 5, contactPhone: "0722333444", postedBy: "system" },
        { title: "House Painting - 3 Rooms", description: "Need 2 experienced painters for interior painting job. Materials provided.", category: "Painting", location: "Sotik Town", ward: "Kapletundo", pay: "KSh 1,200/day", workersNeeded: 2, contactPhone: "0733444555", postedBy: "system" },
        { title: "Construction Workers", description: "Building project in Chemagel needs 8 workers for foundations and masonry work.", category: "Construction", location: "Chemagel", ward: "Chemagel", pay: "KSh 1,000/day", workersNeeded: 8, contactPhone: "0744555666", postedBy: "system" },
        { title: "Event Setup Crew", description: "Need 4 people to help set up wedding venue in Kipsonoi. One day job.", category: "Events", location: "Kipsonoi", ward: "Kipsonoi", pay: "KSh 600/day", workersNeeded: 4, contactPhone: "0755666777", postedBy: "system" },
      ];

      for (const job of casualJobs) {
        await db.casualJob.create({ data: job });
      }
    }

    // Sample training
    const trainingCount = await db.training.count();
    if (trainingCount === 0) {
      const trainings = [
        { title: "Free ICT Training Program", description: "Learn computer skills including Microsoft Office, Internet basics, and email. Certificate upon completion.", provider: "Ajira Digital Program", type: "DIGITAL", location: "Kapletundo", ward: "Kapletundo", isOnline: false },
        { title: "Digital Marketing Masterclass", description: "Learn SEO, Social Media Marketing, Google Ads, and Content Marketing from industry experts.", provider: "Google Digital Skills", type: "DIGITAL", isOnline: true, enrollmentLink: "https://learndigital.withgoogle.com" },
        { title: "Welding & Fabrication Course", description: "3-month hands-on welding course. Learn arc welding, MIG, and TIG techniques.", provider: "Sotik Technical Institute", type: "TECHNICAL", location: "Sotik Town", ward: "Kapletundo" },
        { title: "Agricultural Best Practices Workshop", description: "Workshop on modern farming techniques, soil management, and crop rotation.", provider: "Ministry of Agriculture", type: "WORKSHOP", location: "Ndanai", ward: "Ndanai / Abosi" },
        { title: "Youth Enterprise Development Training", description: "Learn business planning, financial management, and marketing for your startup.", provider: "Youth Enterprise Fund", type: "GOVERNMENT", location: "Bomet Town", isOnline: false },
      ];

      for (const t of trainings) {
        await db.training.create({ data: { ...t, isActive: true } });
      }
    }

    // Sample scholarships
    const scholarshipCount = await db.scholarship.count();
    if (scholarshipCount === 0) {
      const scholarships = [
        { title: "Youth Enterprise Development Fund", description: "Government fund providing low-interest loans to youth-owned enterprises. Groups of 10+ youth can apply.", provider: "Government of Kenya", type: "FUND", amount: "KSh 50,000 - 200,000", eligibility: "Kenyan youth aged 18-35, registered group", applicationLink: "https://www.youthfund.go.ke" },
        { title: "Mastercard Foundation Scholars Program", description: "Full scholarship for undergraduate and graduate studies at partner universities in Africa.", provider: "Mastercard Foundation", type: "SCHOLARSHIP", eligibility: "Academically talented youth from economically disadvantaged backgrounds" },
        { title: "Uwezo Fund", description: "Interest-free loans for youth, women, and PWDs to start or expand businesses.", provider: "Government of Kenya", type: "FUND", amount: "Up to KSh 500,000", eligibility: "Youth groups, women groups, PWD groups" },
        { title: "Bomet County Innovation Challenge", description: "Annual competition for innovative business ideas. Winners receive seed funding and mentorship.", provider: "Bomet County Government", type: "COMPETITION", amount: "KSh 100,000 - 500,000", eligibility: "Youth aged 18-35 from Bomet County" },
      ];

      for (const s of scholarships) {
        await db.scholarship.create({ data: { ...s, isActive: true } });
      }
    }

    // Sample success stories
    const storyCount = await db.successStory.count();
    if (storyCount === 0) {
      await db.successStory.create({
        data: {
          name: "James Kiprop",
          title: "From Unemployed to Farm Manager",
          story: "I registered on AJIRA SOTIK in 2024 when I had no job prospects despite having a diploma in Agriculture. Within two weeks, I saw a posting for a Farm Manager position at Sotik Tea Company. I applied through the platform and got called for an interview. Today, I manage a 200-acre tea plantation and earn KSh 35,000 per month. AJIRA SOTIK changed my life!",
          isPublished: true,
        },
      });
      await db.successStory.create({
        data: {
          name: "Faith Chepkorir",
          title: "Freelancing Success from Chemagel",
          story: "I learned about freelancing through AJIRA SOTIK's digital skills hub. I took the free graphic design courses they recommended and started offering services on Fiverr. Six months later, I now earn over KSh 50,000 per month from international clients, all from my home in Chemagel. I never knew I could earn this much without leaving Sotik!",
          isPublished: true,
        },
      });
    }

    return NextResponse.json({ message: "Seed data created successfully" });
  } catch (error: any) {
    console.error("Seed error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

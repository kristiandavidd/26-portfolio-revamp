/**
 * One place for the canonical addresses and the facts crawlers should agree on.
 * The fallback matches the production domain, so a missing env var locally still
 * produces absolute URLs rather than relative ones in metadata, sitemaps and
 * structured data.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_PORTFOLIO_URL || "https://kristiandav.id"
).replace(/\/$/, "");

export const PERSONAL_URL = (
  process.env.NEXT_PUBLIC_PERSONAL_URL || "https://personal.kristiandav.id"
).replace(/\/$/, "");

/** The role the whole site is built around. */
export const JOB_TITLE = "Fullstack Software Engineer";

/** Stable @id so the person is one entity across the site and the personal side. */
export const PERSON_ID = `${SITE_URL}/#person`;

/** Technologies the work actually uses, used in knowsAbout and llms.txt. */
export const EXPERTISE = [
  "Fullstack web development",
  "Laravel",
  "Next.js",
  "React",
  "TypeScript",
  "PHP",
  "Node.js",
  "MySQL",
  "REST APIs",
  "Internet of Things",
  "Cloud computing",
];

/**
 * Service lines the work maps to, phrased the way people search for them.
 * Feeds the Service catalog in structured data and the brief in llms.txt.
 */
export const SERVICES = [
  "Fullstack web development",
  "Custom web application development",
  "Company profile website development",
  "IT consulting",
  "Software consulting",
  "Laravel development",
  "Next.js development",
  "React development",
  "REST API development",
  "CMS development",
  "IoT solutions",
  "Cloud deployment",
];

/**
 * Broad, intent-covering keyword clusters for metadata and answer engines:
 * roles, services, hiring phrases, local searches and named systems. Kept in
 * one place so every surface (layout, project pages, llms.txt) tells the same
 * story instead of drifting.
 */
export const KEYWORDS = [
  // Roles and title variations
  "Fullstack Software Engineer",
  "Fullstack Developer",
  "Full Stack Web Developer",
  "Most Outstanding Fullstack Developer",
  "Modern Web Developer",
  "Web Developer",
  "Web Application Developer",
  "Frontend Developer",
  "Backend Developer",
  "Software Engineer",
  "Software Developer",
  "Web Programmer",
  "React Developer",
  "Next.js Developer",
  "Laravel Developer",
  "TypeScript Developer",
  "PHP Developer",
  "Node.js Developer",
  "JavaScript Developer",
  "IoT Developer",

  // Services and buyer intent
  "Company Profile Website",
  "Company Profile Web Developer",
  "Company Profile Website Development",
  "IT Consultant",
  "IT Consulting",
  "Technology Consultant",
  "Software Consultant",
  "Custom Web Application",
  "Custom Software Development",
  "Web Application Development Services",
  "SaaS Development",
  "Enterprise Web Application",
  "CMS Development",
  "REST API Development",
  "Loyalty System Development",
  "Ticketing System Development",
  "Event Management System",
  "Data Visualization Dashboard",
  "Smart Farm System",
  "SEO Friendly Website Development",
  "Freelance Fullstack Developer",
  "Hire Fullstack Developer",
  "Remote Fullstack Developer",

  // Local and regional searches
  "Fullstack Developer Semarang",
  "Web Developer Semarang",
  "Software Engineer Semarang",
  "IT Consultant Semarang",
  "Fullstack Developer Indonesia",
  "Web Developer Indonesia",
  "Jasa Pembuatan Website Semarang",
  "Jasa Web Developer Semarang",
  "Konsultan IT Semarang",
  "Pembuatan Company Profile Semarang",
  "Laravel Developer Indonesia",
  "Next.js Developer Indonesia",
];

/** Remove duplicates while preserving order, so composed lists stay tidy. */
export function unique(values: string[]): string[] {
  return Array.from(new Set(values.map((value) => value.trim()).filter(Boolean)));
}

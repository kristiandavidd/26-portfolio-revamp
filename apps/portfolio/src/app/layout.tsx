import type { CSSProperties } from "react";
import type { Metadata } from "next";
import {
  Barlow,
  Fjalla_One,
  Share_Tech_Mono,
} from "next/font/google";
import { BottomBar } from "@/components/layout/BottomBar";
import { PageLoader } from "@/components/layout/PageLoader";
import { SmoothScrollProvider } from "@/components/layout/SmoothScrollProvider";
import { getContent, getSettings } from "@/lib/content";
import {
  EXPERTISE,
  JOB_TITLE,
  KEYWORDS,
  PERSONAL_URL,
  SERVICES,
  SITE_URL,
  unique,
} from "@/lib/seo";
import "./globals.css";

const barlow = Barlow({
  variable: "--font-barlow",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const fjallaOne = Fjalla_One({
  variable: "--font-fjalla-one",
  subsets: ["latin"],
  weight: "400",
});

const shareTechMono = Share_Tech_Mono({
  variable: "--font-share-tech-mono",
  subsets: ["latin"],
  weight: "400",
});

// Every page reads content from the database, so the segment is rendered per
// request. That way a change made in the panel is live without a redeploy.
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { profile, settings } = await getContent();
  const general = await getSettings();
  const role = profile.role.trim() || JOB_TITLE;
  const siteUrl = settings.siteUrl || SITE_URL;
  const description =
    settings.siteDescription ||
    `Portfolio of ${profile.name}, a ${role.toLowerCase()} and IT consultant in ${profile.location}. Fullstack web development, company profile websites and custom Laravel, Next.js and React systems for loyalty, ticketing, tournaments and IoT.`;
  const portrait = profile.heroPortraitUrl;

  const keywords = unique([
    profile.name,
    ...(profile.fullName && profile.fullName !== profile.name
      ? [profile.fullName]
      : []),
    `${profile.name} portfolio`,
    `${profile.name} software engineer`,
    `${profile.name} fullstack developer`,
    role,
    "Dephilia",
    "Dephilia Solution",
    ...KEYWORDS,
    ...(profile.location
      ? [
        profile.location,
        `${role} ${profile.location}`,
        `Web Developer ${profile.location}`,
      ]
      : []),
  ]);

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: `${profile.name} · ${role}`,
      template: `%s · ${profile.name}`,
    },
    description,
    applicationName: `${profile.name} · ${role}`,
    keywords,
    authors: [{ name: profile.name, url: siteUrl }],
    creator: profile.name,
    publisher: profile.name,
    category: "technology",
    icons: { icon: general.favicons.portfolio ?? "/favicon.ico" },
    alternates: {
      canonical: "/",
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    openGraph: {
      type: "profile",
      siteName: `${profile.name} · ${role}`,
      title: `${profile.name} · ${role}`,
      description,
      url: "/",
      locale: "en_US",
      images: portrait
        ? [
          {
            url: portrait,
            width: profile.heroPortraitWidth ?? undefined,
            height: profile.heroPortraitHeight ?? undefined,
            alt: `${profile.name}, ${role}`,
          },
        ]
        : undefined,
    },
    twitter: {
      card: portrait ? "summary_large_image" : "summary",
      title: `${profile.name} · ${role}`,
      description,
      images: portrait ? [portrait] : undefined,
    },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { profile, settings, experience, projects, dephilia } =
    await getContent();
  const general = await getSettings();

  const role = profile.role.trim() || JOB_TITLE;
  const siteUrl = (settings.siteUrl || SITE_URL).replace(/\/$/, "");
  const personId = `${siteUrl}/#person`;
  const description = settings.siteDescription || profile.bio;
  const currentCompany = experience.find((item) => item.current)?.company;
  const sameAs = Array.from(
    new Set([...profile.socials.map((social) => social.url), PERSONAL_URL])
  ).filter((url) => url.replace(/\/$/, "") !== siteUrl);

  // One @graph rather than loose objects, so the person, the site and the
  // company resolve to a single entity for search engine and answer engine.
  const graph = [
    {
      "@type": "Person",
      "@id": personId,
      name: profile.name,
      ...(profile.fullName && profile.fullName !== profile.name
        ? { alternateName: profile.fullName }
        : {}),
      jobTitle: role,
      description: profile.bio || description,
      url: siteUrl,
      ...(profile.email ? { email: `mailto:${profile.email}` } : {}),
      ...(profile.heroPortraitUrl ? { image: profile.heroPortraitUrl } : {}),
      ...(profile.location
        ? { homeLocation: { "@type": "Place", name: profile.location } }
        : {}),
      ...(currentCompany
        ? { worksFor: { "@type": "Organization", name: currentCompany } }
        : {}),
      hasOccupation: {
        "@type": "Occupation",
        name: role,
        skills: EXPERTISE.join(", "),
      },
      knowsAbout: unique([...EXPERTISE, ...SERVICES]),
      ...(sameAs.length > 0 ? { sameAs } : {}),
    },
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      url: siteUrl,
      name: settings.siteTitle || `${profile.name} · ${role}`,
      description,
      inLanguage: "en",
      publisher: { "@id": personId },
    },
    {
      "@type": "ProfilePage",
      "@id": `${siteUrl}/#webpage`,
      url: siteUrl,
      name: `${profile.name} · ${role}`,
      description,
      isPartOf: { "@id": `${siteUrl}/#website` },
      about: { "@id": personId },
      mainEntity: { "@id": personId },
      inLanguage: "en",
    },
    {
      "@type": "Organization",
      "@id": `${siteUrl}/#dephilia`,
      name: dephilia.name,
      legalName: dephilia.legalName || undefined,
      url: dephilia.url,
      description: dephilia.description,
      founder: { "@id": personId },
    },
    {
      "@type": "ProfessionalService",
      "@id": `${siteUrl}/#services`,
      name: `${profile.name} — Fullstack Development & IT Consulting`,
      description: `Fullstack web development, company profile websites, custom web applications and IT consulting by ${profile.name}.`,
      url: siteUrl,
      founder: { "@id": personId },
      provider: { "@id": personId },
      areaServed: [
        { "@type": "Place", name: "Semarang, Indonesia" },
        { "@type": "Country", name: "Indonesia" },
        "Worldwide",
      ],
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: `Services by ${profile.name}`,
        itemListElement: SERVICES.map((service, index) => ({
          "@type": "Offer",
          position: index + 1,
          itemOffered: {
            "@type": "Service",
            name: service,
            serviceType: service,
            provider: { "@id": personId },
          },
        })),
      },
    },
    ...(projects.length > 0
      ? [
        {
          "@type": "ItemList",
          "@id": `${siteUrl}/#work`,
          name: `Selected work by ${profile.name}`,
          itemListElement: projects.map((project, index) => ({
            "@type": "ListItem",
            position: index + 1,
            item: {
              "@type": "CreativeWork",
              name: project.name,
              url: `${siteUrl}/projects/${project.slug}`,
              description: project.blurb,
              ...(project.tags.length > 0
                ? { keywords: project.tags.join(", ") }
                : {}),
              creator: { "@id": personId },
            },
          })),
        },
      ]
      : []),
  ];

  const aboutBackground = profile.aboutBackgroundUrl
    ? `url("${profile.aboutBackgroundUrl.replace(/"/g, "%22")}")`
    : undefined;

  return (
    <html
      lang="en"
      className={`${barlow.variable} ${fjallaOne.variable} ${shareTechMono.variable} h-full bg-black antialiased`}
    >
      <body
        className="flex min-h-full flex-col bg-black text-black"
        style={
          aboutBackground
            ? ({ "--about-bg": aboutBackground } as CSSProperties)
            : undefined
        }
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": graph,
            }).replace(/</g, "\\u003c"),
          }}
        />
        <SmoothScrollProvider>{children}</SmoothScrollProvider>
        <BottomBar musicUrl={general.music?.url ?? null} />
        <PageLoader />
      </body>
    </html>
  );
}

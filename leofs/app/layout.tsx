import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.leopisha.co.ke"),
  title: {
    default: "Leo Pisha | AI Automation Consultancy",
    template: "%s | Leo Pisha",
  },
  description: "Leo Pisha is a business automation company in Kenya. We design and build automation systems that connect your tools, move information between teams and handle repetitive operational work reliably.",
  keywords: [
    "leopisha",
    "Leo Pisha",
    "business automation company Kenya",
    "business process automation Kenya",
    "software automation services Kenya",
    "workflow automation services",
    "workflow automation Nairobi",
    "systems integration",
    "custom automation systems",
    "intelligent document processing",
  ],
  authors: [{ name: "Leo Pisha" }],
  creator: "Leo Pisha",
  publisher: "Leo Pisha",
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    locale: "en_KE",
    url: "https://www.leopisha.co.ke",
    siteName: "Leo Pisha",
    title: "Leo Pisha | AI Automation Consultancy",
    description: "Business automation systems engineered around real operational workflows.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Leo Pisha | AI Automation Consultancy",
    description: "Business automation systems engineered around real operational workflows.",
  },
  verification: { google: "ngWTpi7kVz8a18rC-EC0IXPpUEWa8lJ_dsD0V666Hr8" },
};

const organization = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Leo Pisha",
  url: "https://www.leopisha.co.ke",
  description: "Automation consultancy designing and implementing systems that connect business tools, coordinate workflows and improve operational processes.",
  address: { "@type": "PostalAddress", addressCountry: "KE" },
  areaServed: { "@type": "Country", name: "Kenya" },
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Automation engineering capabilities",
    itemListElement: [
      { "@type": "OfferCatalog", name: "Workflow automation and orchestration" },
      { "@type": "OfferCatalog", name: "Intelligent document processing" },
      { "@type": "OfferCatalog", name: "Systems integration" },
      { "@type": "OfferCatalog", name: "AI-enabled operational systems" },
      { "@type": "OfferCatalog", name: "Automation operations and improvement" },
    ],
  },
};
const website = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Leo Pisha",
  url: "https://www.leopisha.co.ke",
};

const professionalService = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: "Leo Pisha",
  url: "https://www.leopisha.co.ke",
  description:
    "Leo Pisha is an industry-independent business automation consultancy based in Nairobi, Kenya. We design and build automation systems that connect business tools, coordinate workflows, process documents and handle repetitive operational work reliably — with people retaining control over important decisions.",
  serviceType: "Business automation consultancy",
  areaServed: { "@type": "Country", name: "Kenya" },
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Automation engineering capabilities",
    itemListElement: [
      { "@type": "Offer", name: "Business process automation", description: "Request routing, document collection, approval management and exception handling for repeatable office work." },
      { "@type": "Offer", name: "Systems integration", description: "Connections between business applications, databases and APIs so information moves reliably across your stack." },
      { "@type": "Offer", name: "Intelligent document processing", description: "Capture, validate and route information from documents, with human review for exceptions." },
      { "@type": "Offer", name: "AI-enabled operational workflows", description: "Practical AI applied where it adds real operational value, not automatically." },
    ],
  },
  address: { "@type": "PostalAddress", addressCountry: "KE" },
};

const services = [
  {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Business process automation",
    serviceType: "Business process automation",
    provider: {
      "@type": "Organization",
      name: "Leo Pisha",
      url: "https://www.leopisha.co.ke",
    },
    areaServed: { "@type": "Country", name: "Kenya" },
    description:
      "Multi-step processes with conditional logic, approval routing, exception handling and background execution that run without manual coordination.",
  },
  {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Systems integration",
    serviceType: "Systems integration",
    provider: {
      "@type": "Organization",
      name: "Leo Pisha",
      url: "https://www.leopisha.co.ke",
    },
    areaServed: { "@type": "Country", name: "Kenya" },
    description:
      "Connections between business applications, databases, APIs and existing software so information moves reliably across your stack.",
  },
  {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Intelligent document processing",
    serviceType: "Intelligent document processing",
    provider: {
      "@type": "Organization",
      name: "Leo Pisha",
      url: "https://www.leopisha.co.ke",
    },
    areaServed: { "@type": "Country", name: "Kenya" },
    description:
      "Capture, validate and route information from documents, with human review for exceptions and unclear cases.",
  },
];

export const viewport: Viewport = {
  themeColor: [{ media: "(prefers-color-scheme: light)", color: "#F4F3EF" }, { media: "(prefers-color-scheme: dark)", color: "#0D151C" }],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" suppressHydrationWarning><head>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organization) }} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(website) }} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(professionalService) }} />
    {services.map((service, index) => (
      <script
        key={index}
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(service) }}
      />
    ))}
  </head><body className="min-h-screen bg-background text-foreground antialiased"><div className="flex min-h-screen flex-col"><Header /><main className="flex-1">{children}</main><Footer /></div></body></html>;
}

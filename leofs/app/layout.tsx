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
  description: "Leo Pisha designs and implements business automation systems, connecting workflows, documents and software so operational work moves with less manual coordination.",
  keywords: [
    "leopisha",
    "Leo Pisha",
    "AI automation consultancy Kenya",
    "business process automation Kenya",
    "workflow automation services",
    "AI workflow automation",
    "intelligent document processing",
    "systems integration",
    "custom automation solutions",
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
  </head><body className="min-h-screen bg-background text-foreground antialiased"><div className="flex min-h-screen flex-col"><Header /><main className="flex-1">{children}</main><Footer /></div></body></html>;
}

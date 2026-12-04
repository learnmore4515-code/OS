import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Business Automation Consultancy Kenya | Leo Pisha",
  description:
    "Leo Pisha is a Kenya-based business automation consultancy. We engineer intelligent automation systems for business operations — business process automation, AI-powered systems and systems integration — serving businesses in Nairobi and across Kenya.",
  keywords: [
    "business automation consultancy Kenya",
    "automation agency Kenya",
    "business process automation Kenya",
    "AI automation agency Kenya",
    "workflow automation company Kenya",
  ],
  openGraph: {
    title: "Business Automation Consultancy Kenya | Leo Pisha",
    description:
      "Kenya-based business automation consultancy engineering intelligent automation systems for business operations.",
    type: "website",
    url: "https://www.leopisha.co.ke/services/kenya",
  },
  alternates: {
    canonical: "https://www.leopisha.co.ke/services/kenya",
  },
};

export default function KenyaPage() {
  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    serviceType: "Business Automation Consultancy",
    provider: {
      "@type": "Organization",
      name: "Leo Pisha",
      url: "https://www.leopisha.co.ke",
    },
    areaServed: "KE",
    hasOfferedCatalog: {
      "@type": "OfferCatalog",
      name: "Business automation capabilities",
      itemOffered: [
        { "@type": "Service", name: "Business Process Automation" },
        { "@type": "Service", name: "AI-Powered Business Systems" },
        { "@type": "Service", name: "Systems Integration" },
        { "@type": "Service", name: "Operational Workflow Engineering" },
        { "@type": "Service", name: "Custom Automation Systems" },
      ],
    },
    description:
      "Leo Pisha is a Kenya-based business automation consultancy engineering intelligent automation systems for business operations across industries.",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: "https://www.leopisha.co.ke/" },
              { "@type": "ListItem", position: 2, name: "Services", item: "https://www.leopisha.co.ke/services" },
              { "@type": "ListItem", position: 3, name: "Business Automation Consultancy Kenya", item: "https://www.leopisha.co.ke/services/kenya" },
            ],
          }),
        }}
      />
      <section className="section-padding bg-background">
        <div className="container-custom">
          <h1 className="font-heading font-medium text-4xl sm:text-5xl lg:text-6xl text-foreground mb-5">
            Business Automation Consultancy for Kenya
          </h1>
          <p className="text-muted-foreground text-lg sm:text-xl leading-relaxed mb-10">
            Leo Pisha is a Kenya-based automation consultancy. We engineer intelligent automation systems for business operations — eliminating operational bottlenecks, connecting disconnected business applications and automating complex multi-step workflows. Serving businesses in Nairobi, Mombasa, Kisumu and across Kenya.
          </p>

          <div className="grid md:grid-cols-2 gap-8 mb-12">
            <div className="bg-card border border-border-soft rounded-lg p-7 lg:p-9">
              <h3 className="font-heading font-semibold text-xl text-foreground mb-4">Why Kenya-based matters</h3>
              <ul className="space-y-3 text-muted-foreground text-base leading-relaxed">
                <li>We understand Kenyan business workflows and regulatory context</li>
                <li>Local team, responsive support</li>
                <li>Timezone-aligned with your team</li>
                <li>Built around how Kenyan businesses actually operate</li>
              </ul>
            </div>

            <div className="bg-card border border-border-soft rounded-lg p-7 lg:p-9">
              <h3 className="font-heading font-semibold text-xl text-foreground mb-4">What we engineer</h3>
              <ul className="space-y-3 text-muted-foreground text-base leading-relaxed">
                <li>Business process automation</li>
                <li>AI-powered business systems</li>
                <li>Systems integration</li>
                <li>Operational workflow engineering</li>
                <li>Custom automation systems</li>
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="https://calendly.com/leopishaagency/new-meeting">
              <button className="inline-flex items-center justify-center px-8 py-3.5 bg-primary text-on-primary rounded-lg font-medium hover:bg-primary/90 transition-colors">
                Book a Discovery Call
              </button>
            </Link>
            <Link href="/services">
              <button className="inline-flex items-center justify-center px-8 py-3.5 border border-border-soft rounded-lg font-medium text-foreground hover:border-accent/50 hover:bg-accent/5 hover:text-accent transition-colors">
                View all capabilities
              </button>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

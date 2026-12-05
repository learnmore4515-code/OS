import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Document Processing & Verification Automation | Leo Pisha",
  description:
    "Document processing automation for business operations: intake, extraction, validation and routing of documents and supporting files. Reduce manual document chasing and verification.",
  keywords: [
    "document processing automation Kenya",
    "document verification workflow",
    "business document automation Kenya",
    "document intake automation",
  ],
  openGraph: {
    title: "Document Processing & Verification Automation | Leo Pisha",
    description:
      "Document processing workflow design: document intake, information extraction, validation and routing to the appropriate reviewer.",
    type: "website",
    url: "https://www.leopisha.co.ke/services/claims-automation",
  },
  alternates: {
    canonical: "https://www.leopisha.co.ke/services/claims-automation",
  },
};

export default function ClaimsAutomationPage() {
  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    serviceType: "Document Processing & Verification Automation",
    provider: {
      "@type": "Organization",
      name: "Leo Pisha",
      url: "https://www.leopisha.co.ke",
    },
    areaServed: "KE",
    audience: {
      "@type": "Audience",
      audienceType: "Businesses and teams processing high volumes of documents",
    },
    description:
      "Document processing workflow design: document intake, information extraction, validation and routing to the appropriate reviewer.",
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
              { "@type": "ListItem", position: 3, name: "Document Processing & Verification Automation", item: "https://www.leopisha.co.ke/services/claims-automation" },
            ],
          }),
        }}
      />
      <section className="section-padding bg-background">
        <div className="container-custom">
          <h1 className="font-heading font-medium text-4xl sm:text-5xl lg:text-6xl text-foreground mb-5">
            Document Processing & Verification Automation
          </h1>
          <p className="text-muted-foreground text-lg sm:text-xl leading-relaxed mb-10">
            Document workflows can be designed to structure document intake, extract relevant information, validate requirements and route cases to the appropriate reviewer. The exact workflow depends on your systems, controls and approval policies.
          </p>

          <div className="grid md:grid-cols-2 gap-8 mb-12">
            <div className="bg-card border border-border-soft rounded-lg p-7 lg:p-9">
              <h3 className="font-heading font-semibold text-xl text-foreground mb-4">The problem</h3>
              <ul className="space-y-3 text-muted-foreground text-base leading-relaxed">
                <li>Documents slow down at handoffs between teams — intake, review, verification and settlement</li>
                <li>Missing documents and incomplete information cause repeated follow-ups</li>
                <li>Manual data entry creates errors and slows processing</li>
                <li>People wait for outcomes they expect faster</li>
              </ul>
            </div>

            <div className="bg-card border border-border-soft rounded-lg p-7 lg:p-9">
              <h3 className="font-heading font-semibold text-xl text-foreground mb-4">What we automate</h3>
              <ul className="space-y-3 text-muted-foreground text-base leading-relaxed">
                <li>Document intake and checklist creation</li>
                <li>Document ingestion and AI extraction</li>
                <li>Completeness checks and triage</li>
                <li>Rules-based routing with human approval where required</li>
                <li>Case tracking and status visibility</li>
              </ul>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-8 mb-12">
            <div className="bg-card border border-border-soft rounded-lg p-7 lg:p-9">
              <h3 className="font-heading font-semibold text-xl text-foreground mb-4">Step-by-step workflow</h3>
              <ul className="space-y-3 text-muted-foreground text-base leading-relaxed">
                <li>Document submitted — details captured automatically</li>
                <li>Files uploaded and extracted with AI where appropriate</li>
                <li>Submission triaged and routed to the right reviewer</li>
                <li>Approval requests routed under agreed controls</li>
                <li>Reviewer manages complex cases end-to-end</li>
              </ul>
            </div>

            <div className="bg-card border border-border-soft rounded-lg p-7 lg:p-9">
              <h3 className="font-heading font-semibold text-xl text-foreground mb-4">Potential operational improvements</h3>
              <ul className="space-y-3 text-muted-foreground text-base leading-relaxed">
                <li>Clearer visibility into case status and outstanding requirements</li>
                <li>Less duplicate data entry</li>
                <li>More consistent triage and routing</li>
                <li>Better visibility for processing teams</li>
              </ul>
            </div>
          </div>

          <div className="mt-12 bg-card border border-border-soft rounded-lg p-8 lg:p-10">
            <h3 className="font-heading font-semibold text-xl text-foreground mb-4">Frequently asked questions</h3>
            <div className="space-y-4">
              <div className="border-b border-border/70 pb-4">
                <p className="font-medium text-foreground">How long does document processing automation take to implement?</p>
                <p className="mt-2 text-sm text-muted-foreground">Implementation timing depends on the document workflow, integrations, data access and approval controls. We establish scope before committing to a delivery plan.</p>
              </div>
              <div className="border-b border-border/70 pb-4">
                <p className="font-medium text-foreground">Which document types work best for automation?</p>
                <p className="mt-2 text-sm text-muted-foreground">Forms, certificates, IDs and supporting files with straightforward documentation are the best candidates. Complex multi-party submissions still need human review — we route those automatically.</p>
              </div>
              <div className="border-b border-border/70 pb-4">
                <p className="font-medium text-foreground">Do we need to replace our document system?</p>
                <p className="mt-2 text-sm text-muted-foreground">No. Automation integrates with your existing document storage and business systems. We connect to what you already use.</p>
              </div>
              <div className="border-b border-border/70 pb-4">
                <p className="font-medium text-foreground">Is customer data secure?</p>
                <p className="mt-2 text-sm text-muted-foreground">Yes. All document processing and data handling follows Kenyan data protection requirements. Customer data stays within your controlled environment.</p>
              </div>
            </div>
          </div>

          <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="https://calendly.com/leopishaagency/new-meeting">
              <button className="inline-flex items-center justify-center px-8 py-3.5 bg-primary text-on-primary rounded-lg font-medium hover:bg-primary/90 transition-colors">
                Book a Discovery Call
              </button>
            </Link>
            <Link href="/workflows">
              <button className="inline-flex items-center justify-center px-8 py-3.5 border border-border-soft rounded-lg font-medium text-foreground hover:border-accent/50 hover:bg-accent/5 hover:text-accent transition-colors">
                View example workflows
              </button>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

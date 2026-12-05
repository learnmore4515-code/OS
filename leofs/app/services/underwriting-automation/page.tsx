import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Risk Assessment & Decision Automation | Leo Pisha",
  description:
    "Risk assessment and decision automation: structured intake, data validation, document checks, rules-based routing and exception handling. Faster, more consistent decisions with human oversight.",
  keywords: [
    "risk assessment automation Kenya",
    "decision automation workflow",
    "rules-based routing automation",
    "business decision automation Kenya",
  ],
  openGraph: {
    title: "Risk Assessment & Decision Automation | Leo Pisha",
    description:
      "Risk assessment workflow design: structured intake, data validation, document checks, rules-based routing and exception handling.",
    type: "website",
    url: "https://www.leopisha.co.ke/services/underwriting-automation",
  },
  alternates: {
    canonical: "https://www.leopisha.co.ke/services/underwriting-automation",
  },
};

export default function UnderwritingAutomationPage() {
  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    serviceType: "Risk Assessment & Decision Automation",
    provider: {
      "@type": "Organization",
      name: "Leo Pisha",
      url: "https://www.leopisha.co.ke",
    },
    areaServed: "KE",
    audience: {
      "@type": "Audience",
      audienceType: "Businesses and teams making structured decisions and assessments",
    },
    description:
      "Risk assessment workflow design: structured intake, data validation, document checks, rules-based routing and exception handling.",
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
              { "@type": "ListItem", position: 3, name: "Risk Assessment & Decision Automation", item: "https://www.leopisha.co.ke/services/underwriting-automation" },
            ],
          }),
        }}
      />
      <section className="section-padding bg-background">
        <div className="container-custom">
          <h1 className="font-heading font-medium text-4xl sm:text-5xl lg:text-6xl text-foreground mb-5">
            Risk Assessment & Decision Automation
          </h1>
          <p className="text-muted-foreground text-lg sm:text-xl leading-relaxed mb-10">
            Assessment and decision workflows can be designed to validate submission data, check required documents, apply agreed business rules and route exceptions to the right person. The final design depends on your risk criteria, systems and approval controls.
          </p>

          <div className="grid md:grid-cols-2 gap-8 mb-12">
            <div className="bg-card border border-border-soft rounded-lg p-7 lg:p-9">
              <h3 className="font-heading font-semibold text-xl text-foreground mb-4">The problem</h3>
              <ul className="space-y-3 text-muted-foreground text-base leading-relaxed">
                <li>Review queues grow when decisions depend on manual coordination</li>
                <li>Scoring is inconsistent when done by hand across different reviewers</li>
                <li>Issuance delays frustrate partners and customers</li>
                <li>Manual assessment misses patterns that automation would catch</li>
              </ul>
            </div>

            <div className="bg-card border border-border-soft rounded-lg p-7 lg:p-9">
              <h3 className="font-heading font-semibold text-xl text-foreground mb-4">What we automate</h3>
              <ul className="space-y-3 text-muted-foreground text-base leading-relaxed">
                <li>Risk scoring models</li>
                <li>Rules-based routing for standard submissions</li>
                <li>Exception routing and management</li>
                <li>Partner portal and reviewer dashboard</li>
                <li>Compliance and audit reporting</li>
              </ul>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-8 mb-12">
            <div className="bg-card border border-border-soft rounded-lg p-7 lg:p-9">
              <h3 className="font-heading font-semibold text-xl text-foreground mb-4">Step-by-step workflow</h3>
              <ul className="space-y-3 text-muted-foreground text-base leading-relaxed">
                <li>Application submitted via portal</li>
                <li>Score calculated automatically from application data</li>
                <li>Standard cases handled under agreed review and approval rules</li>
                <li>Complex cases routed to reviewer with supporting data</li>
                <li>Decision issued and bound once made</li>
              </ul>
            </div>

            <div className="bg-card border border-border-soft rounded-lg p-7 lg:p-9">
              <h3 className="font-heading font-semibold text-xl text-foreground mb-4">Outcomes</h3>
              <ul className="space-y-3 text-muted-foreground text-base leading-relaxed">
                <li>Faster quote-to-bind decisions</li>
                <li>Reduced manual assessment effort</li>
                <li>Consistent risk decisions</li>
                <li>Faster processing</li>
              </ul>
            </div>
          </div>

          <div className="mt-12 bg-card border border-border-soft rounded-lg p-8 lg:p-10">
            <h3 className="font-heading font-semibold text-xl text-foreground mb-4">Frequently asked questions</h3>
            <div className="space-y-4">
              <div className="border-b border-border/70 pb-4">
                <p className="font-medium text-foreground">Which assessment tasks can be automated?</p>
                <p className="mt-2 text-sm text-muted-foreground">Possible workflow design includes data validation, document checks and rules-based routing. Approval authority remains with your designated reviewers unless an approved control framework specifies otherwise.</p>
              </div>
              <div className="border-b border-border/70 pb-4">
                <p className="font-medium text-foreground">Will automation replace reviewers?</p>
                <p className="mt-2 text-sm text-muted-foreground">No. Automation handles routine decisions and data collection. Reviewers focus on complex cases that need judgment — with all the information they need in front of them.</p>
              </div>
              <div className="border-b border-border/70 pb-4">
                <p className="font-medium text-foreground">How long does decision automation take to implement?</p>
                <p className="mt-2 text-sm text-muted-foreground">Implementation timing depends on decision rules, existing systems, data quality and approval requirements. Scope is established before a delivery plan is agreed.</p>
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

import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Fraud Detection & Prevention | Leo Pisha",
  description:
    "Fraud detection and prevention for business operations: scoring at intake, network analysis, anomaly detection and investigator case management. Stop losses before they happen.",
  keywords: [
    "fraud detection Kenya",
    "fraud prevention automation",
    "anomaly detection business Kenya",
    "investigator case management",
  ],
  openGraph: {
    title: "Fraud Detection & Prevention | Leo Pisha",
    description:
      "Fraud detection at intake: scoring, network analysis, anomaly detection and investigator case management.",
    type: "website",
    url: "https://www.leopisha.co.ke/services/fraud-detection-prevention",
  },
  alternates: {
    canonical: "https://www.leopisha.co.ke/services/fraud-detection-prevention",
  },
};

export default function FraudDetectionPreventionPage() {
  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    serviceType: "Fraud Detection & Prevention",
    provider: {
      "@type": "Organization",
      name: "Leo Pisha",
      url: "https://www.leopisha.co.ke",
    },
    areaServed: "KE",
    audience: {
      "@type": "Audience",
      audienceType: "Businesses and teams processing transactions and applications",
    },
    description:
      "Fraud detection at intake: scoring, network analysis, anomaly detection and investigator case management.",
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
              { "@type": "ListItem", position: 3, name: "Fraud Detection & Prevention", item: "https://www.leopisha.co.ke/services/fraud-detection-prevention" },
            ],
          }),
        }}
      />
      <section className="section-padding bg-background">
        <div className="container-custom">
          <h1 className="font-heading font-medium text-4xl sm:text-5xl lg:text-6xl text-foreground mb-5">
            Fraud Detection & Prevention
          </h1>
          <p className="text-muted-foreground text-lg sm:text-xl leading-relaxed mb-10">
            Fraud detection at intake. Leo Pisha helps businesses implement fraud scoring, network analysis, anomaly detection and investigator case management — stopping losses before they happen.
          </p>

          <div className="grid md:grid-cols-2 gap-8 mb-12">
            <div className="bg-card border border-border-soft rounded-lg p-7 lg:p-9">
              <h3 className="font-heading font-semibold text-xl text-foreground mb-4">The problem</h3>
              <ul className="space-y-3 text-muted-foreground text-base leading-relaxed">
                <li>Fraudulent transactions slip through without systematic detection</li>
                <li>Investigators spend time on low-risk cases instead of high-risk ones</li>
                <li>Fraud patterns go unnoticed across transaction data</li>
                <li>No structured way to track and manage investigation outcomes</li>
              </ul>
            </div>

            <div className="bg-card border border-border-soft rounded-lg p-7 lg:p-9">
              <h3 className="font-heading font-semibold text-xl text-foreground mb-4">What we detect</h3>
              <ul className="space-y-3 text-muted-foreground text-base leading-relaxed">
                <li>Fraud scoring at intake</li>
                <li>Network analysis and link detection</li>
                <li>Anomaly detection across transactions</li>
                <li>Investigator case management</li>
                <li>Suspicious activity reporting automation</li>
              </ul>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-8 mb-12">
            <div className="bg-card border border-border-soft rounded-lg p-7 lg:p-9">
              <h3 className="font-heading font-semibold text-xl text-foreground mb-4">Step-by-step workflow</h3>
              <ul className="space-y-3 text-muted-foreground text-base leading-relaxed">
                <li>Transaction submitted — configured risk indicators checked and flagged for review</li>
                <li>High-risk cases flagged for investigator review</li>
                <li>Network analysis finds related suspicious transactions</li>
                <li>Investigator manages case through resolution</li>
                <li>Reports filed automatically when thresholds met</li>
              </ul>
            </div>

            <div className="bg-card border border-border-soft rounded-lg p-7 lg:p-9">
              <h3 className="font-heading font-semibold text-xl text-foreground mb-4">Outcomes</h3>
              <ul className="space-y-3 text-muted-foreground text-base leading-relaxed">
                <li>Early fraud detection at intake</li>
                <li>Reduced fraudulent payouts</li>
                <li>Faster investigation cycles</li>
                <li>Lower losses</li>
              </ul>
            </div>
          </div>

          <div className="mt-12 bg-card border border-border-soft rounded-lg p-8 lg:p-10">
            <h3 className="font-heading font-semibold text-xl text-foreground mb-4">Frequently asked questions</h3>
            <div className="space-y-4">
              <div className="border-b border-border/70 pb-4">
                <p className="font-medium text-foreground">What types of fraud does the system detect?</p>
                <p className="mt-2 text-sm text-muted-foreground">False claims, inflated claims, duplicate claims, staged incidents and organized fraud rings detected through network analysis.</p>
              </div>
              <div className="border-b border-border/70 pb-4">
                <p className="font-medium text-foreground">Does fraud detection replace investigators?</p>
                <p className="mt-2 text-sm text-muted-foreground">No. Automation flags suspicious cases for investigation. Investigators make the final determination with all evidence in one place.</p>
              </div>
              <div className="border-b border-border/70 pb-4">
                <p className="font-medium text-foreground">How quickly does fraud detection work?</p>
                <p className="mt-2 text-sm text-muted-foreground">Fraud scoring happens at intake — before a case is approved. Suspicious cases are flagged immediately, not weeks later.</p>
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

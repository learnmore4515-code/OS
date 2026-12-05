import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Renewal & Expiry Tracking Automation | Leo Pisha",
  description:
    "Renewal and expiry tracking automation: deadline monitoring, reminder sequences and follow-up workflows. Reduce missed renewals and lapsed agreements through consistent, timely reminders.",
  keywords: [
    "renewal tracking automation Kenya",
    "expiry reminder automation",
    "deadline tracking workflow Kenya",
    "renewal follow-up automation",
  ],
  openGraph: {
    title: "Renewal & Expiry Tracking Automation | Leo Pisha",
    description:
      "Automated renewal reminders, expiry date tracking and follow-up workflows. Improve retention and reduce lapsed agreements.",
    type: "website",
    url: "https://www.leopisha.co.ke/services/insurance-renewal-automation",
  },
  alternates: {
    canonical: "https://www.leopisha.co.ke/services/insurance-renewal-automation",
  },
};

export default function InsuranceRenewalAutomationPage() {
  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    serviceType: "Renewal & Expiry Tracking Automation",
    provider: {
      "@type": "Organization",
      name: "Leo Pisha",
      url: "https://www.leopisha.co.ke",
    },
    areaServed: "KE",
    audience: {
      "@type": "Audience",
      audienceType: "Businesses and teams managing renewals, contracts and expirations",
    },
    description:
      "Automated renewal reminders, expiry date tracking and follow-up workflows.",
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
              { "@type": "ListItem", position: 3, name: "Renewal & Expiry Tracking Automation", item: "https://www.leopisha.co.ke/services/insurance-renewal-automation" },
            ],
          }),
        }}
      />
      <section className="section-padding bg-background">
        <div className="container-custom">
          <h1 className="font-heading font-medium text-4xl sm:text-5xl lg:text-6xl text-foreground mb-5">
            Renewal & Expiry Tracking Automation
          </h1>
          <p className="text-muted-foreground text-lg sm:text-xl leading-relaxed mb-10">
            Agreements, contracts and policies lapse when renewal reminders are missed or handled manually. Leo Pisha helps teams automate renewal reminders, expiry tracking and follow-up workflows — improving retention and reducing lapsed agreements.
          </p>

          <div className="grid md:grid-cols-2 gap-8 mb-12">
            <div className="bg-card border border-border-soft rounded-lg p-7 lg:p-9">
              <h3 className="font-heading font-semibold text-xl text-foreground mb-4">The problem</h3>
              <ul className="space-y-3 text-muted-foreground text-base leading-relaxed">
                <li>Agreements lapse because renewal reminders are missed or manual</li>
                <li>No clear view of upcoming renewals and expirations</li>
                <li>Renewal follow-ups depend on individual memory</li>
                <li>Clients or customers leave because they were not reminded in time</li>
                <li>Retention suffers without a structured renewal process</li>
              </ul>
            </div>

            <div className="bg-card border border-border-soft rounded-lg p-7 lg:p-9">
              <h3 className="font-heading font-semibold text-xl text-foreground mb-4">What we automate</h3>
              <ul className="space-y-3 text-muted-foreground text-base leading-relaxed">
                <li>Expiry date tracking and alerts</li>
                <li>Automated renewal reminder sequences</li>
                <li>Renewal follow-up scheduling and routing</li>
                <li>Expiry risk flagging and prioritization</li>
                <li>Client renewal communication templates</li>
              </ul>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-8 mb-12">
            <div className="bg-card border border-border-soft rounded-lg p-7 lg:p-9">
              <h3 className="font-heading font-semibold text-xl text-foreground mb-4">Outcomes</h3>
              <ul className="space-y-3 text-muted-foreground text-base leading-relaxed">
                <li>Higher renewal retention rates</li>
                <li>Fewer lapsed agreements</li>
                <li>Consistent, timely renewal reminders</li>
                <li>Less manual tracking and follow-up work</li>
                <li>Better visibility into upcoming renewals</li>
              </ul>
            </div>

            <div className="bg-card border border-border-soft rounded-lg p-7 lg:p-9">
              <h3 className="font-heading font-semibold text-xl text-foreground mb-4">Example workflow</h3>
              <ul className="space-y-3 text-muted-foreground text-base leading-relaxed">
                <li>Renewal or expiry date approaches</li>
                <li>Automated reminder sent to the relevant party</li>
                <li>Follow-up scheduled if no response</li>
                <li>Escalation to the account owner if still unresolved</li>
                <li>Agreement renewed — or flagged for intervention</li>
              </ul>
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

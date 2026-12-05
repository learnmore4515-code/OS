import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Workflow Automation Company Kenya | Leo Pisha",
  description:
    "Leo Pisha is a workflow automation company in Kenya. We build systems that route requests, collect documents, manage approvals and connect your tools — so routine work stops getting stuck.",
  keywords: [
    "workflow automation company kenya",
    "workflow automation services kenya",
    "workflow automation kenya",
    "business workflow automation kenya",
  ],
  openGraph: {
    title: "Workflow Automation Company Kenya | Leo Pisha",
    description:
      "Workflow automation in Kenya: request routing, document collection, approval management and systems integration.",
    type: "website",
    url: "https://www.leopisha.co.ke/services/workflow-automation-kenya",
  },
  alternates: {
    canonical: "https://www.leopisha.co.ke/services/workflow-automation-kenya",
  },
};

export default function WorkflowAutomationKenyaPage() {
  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    serviceType: "Workflow Automation",
    provider: {
      "@type": "Organization",
      name: "Leo Pisha",
      url: "https://www.leopisha.co.ke",
    },
    areaServed: "KE",
    audience: {
      "@type": "Audience",
      audienceType: "Kenyan businesses and teams with manual repetitive workflows",
    },
    description:
      "Workflow automation systems: request routing, document collection, approval management and systems integration for Kenyan companies.",
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://www.leopisha.co.ke/" },
      { "@type": "ListItem", position: 2, name: "Services", item: "https://www.leopisha.co.ke/services" },
      { "@type": "ListItem", position: 3, name: "Workflow Automation Kenya", item: "https://www.leopisha.co.ke/services/workflow-automation-kenya" },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <section className="border-b border-border bg-primary py-24 pt-32 text-on-primary sm:py-28 sm:pt-36">
        <div className="container-custom">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent-soft">Workflow Automation · Kenya</p>
            <h1 className="mt-6 font-heading text-4xl font-semibold leading-[1.05] tracking-tight text-on-primary sm:text-5xl lg:text-[4rem]">
              Workflow Automation for Kenyan Companies
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-on-primary/70">
              Leo Pisha builds systems that route requests, collect client documents, manage approvals and connect your existing tools — so routine work stops getting stuck between teams.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="https://calendly.com/leopishaagency/new-meeting" className="inline-flex items-center justify-center bg-accent px-6 py-4 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-soft">Book a free consultation</Link>
              <Link href="/workflows" className="inline-flex items-center justify-center border border-white/25 px-6 py-4 text-sm font-semibold text-on-primary transition-colors hover:border-white/60 hover:bg-white/5">See example workflows <span className="ml-2" aria-hidden="true">&#8599;</span></Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-24" aria-labelledby="problems-heading">
        <div className="container-custom">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">What we solve</p>
            <h2 id="problems-heading" className="mt-5 font-heading text-3xl font-semibold leading-tight text-foreground sm:text-4xl">
              Five workflow bottlenecks we fix
            </h2>
          </div>
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                title: "Requests sit in an inbox",
                body: "WhatsApp, email and web requests arrive but someone sorts them by hand. We route them to the right person automatically.",
              },
              {
                title: "Missing documents stall work",
                body: "Teams chase IDs, certificates and invoices by phone and email. We build request and reminder workflows so nothing waits on paperwork.",
              },
              {
                title: "Data entered twice",
                body: "The same customer details get typed into spreadsheets, inboxes and business software. We connect your tools so data updates once, everywhere.",
              },
              {
                title: "Approvals stall between teams",
                body: "Work crosses departments but no one owns the handoff. We give every step a clear owner and visible status.",
              },
              {
                title: "Off-the-shelf software doesn't fit",
                body: "Standard tools force you to change your process. We build around how your business actually works.",
              },
            ].map((item, index) => (
              <article key={item.title} className="border border-border rounded-lg p-6">
                <h3 className="font-heading text-xl font-semibold text-foreground mb-2">{item.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{item.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-muted/60 py-16 sm:py-20">
        <div className="container-custom grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Why Leo Pisha</p>
            <h2 className="mt-5 font-heading text-3xl font-semibold leading-tight text-foreground sm:text-4xl">Engineered for your process.</h2>
          </div>
          <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
            <div>
              <h3 className="font-semibold text-foreground">Human oversight</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Sensitive decisions, uncertain documents and exceptions go to a person.</p>
            </div>
            <div>
              <h3 className="font-semibold text-foreground">You own it</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">The systems we build belong to you. No vendor lock-in.</p>
            </div>
            <div>
              <h3 className="font-semibold text-foreground">Visible execution</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Every step has a clear owner and known status.</p>
            </div>
            <div>
              <h3 className="font-semibold text-foreground">Kenya-based</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">We understand how Kenyan businesses actually operate.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-24">
        <div className="container-custom flex flex-col gap-7 border-t border-border pt-10 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Start with one process</p>
            <h2 className="mt-5 font-heading text-3xl font-semibold leading-tight text-foreground sm:text-4xl">Bring us the work your team handles manually.</h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">We will look at how it works today and tell you honestly whether automation is worth doing.</p>
          </div>
          <Link href="https://calendly.com/leopishaagency/new-meeting" className="inline-flex shrink-0 items-center justify-center bg-primary px-7 py-4 text-sm font-semibold text-on-primary transition-colors hover:bg-secondary">Book a free consultation <span className="ml-3" aria-hidden="true">&#8599;</span></Link>
        </div>
      </section>
    </>
  );
}

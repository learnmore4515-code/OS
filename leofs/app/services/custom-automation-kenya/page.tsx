import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Custom Automation Solutions Kenya | Leo Pisha",
  description:
    "Leo Pisha builds custom automation solutions for Kenyan businesses: systems designed around your process, not off-the-shelf software you have to bend to.",
  keywords: [
    "custom automation solutions kenya",
    "custom business automation kenya",
    "automation consultants kenya",
    "systems integration services kenya",
  ],
  openGraph: {
    title: "Custom Automation Solutions Kenya | Leo Pisha",
    description:
      "Custom automation solutions in Kenya: workflow systems built around how your business actually operates.",
    type: "website",
    url: "https://www.leopisha.co.ke/services/custom-automation-kenya",
  },
  alternates: {
    canonical: "https://www.leopisha.co.ke/services/custom-automation-kenya",
  },
};

export default function CustomAutomationKenyaPage() {
  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    serviceType: "Custom Automation Solutions",
    provider: {
      "@type": "Organization",
      name: "Leo Pisha",
      url: "https://www.leopisha.co.ke",
    },
    areaServed: "KE",
    audience: {
      "@type": "Audience",
      audienceType: "Kenyan businesses needing automation built around their process",
    },
    description:
      "Custom automation solutions: systems integration and workflow engineering built around how Kenyan businesses actually operate.",
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://www.leopisha.co.ke/" },
      { "@type": "ListItem", position: 2, name: "Services", item: "https://www.leopisha.co.ke/services" },
      { "@type": "ListItem", position: 3, name: "Custom Automation Solutions Kenya", item: "https://www.leopisha.co.ke/services/custom-automation-kenya" },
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
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent-soft">Custom Automation · Kenya</p>
            <h1 className="mt-6 font-heading text-4xl font-semibold leading-[1.05] tracking-tight text-on-primary sm:text-5xl lg:text-[4rem]">
              Custom Automation Solutions for Kenyan Businesses
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-on-primary/70">
              Leo Pisha builds automation systems designed around how your business actually operates — not off-the-shelf software you have to bend to.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="https://calendly.com/leopishaagency/new-meeting" className="inline-flex items-center justify-center bg-accent px-6 py-4 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-soft">Book a free consultation</Link>
              <Link href="/workflows" className="inline-flex items-center justify-center border border-white/25 px-6 py-4 text-sm font-semibold text-on-primary transition-colors hover:border-white/60 hover:bg-white/5">See example workflows <span className="ml-2" aria-hidden="true">&#8599;</span></Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-24" aria-labelledby="approach-heading">
        <div className="container-custom">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">How we work</p>
            <h2 id="approach-heading" className="mt-5 font-heading text-3xl font-semibold leading-tight text-foreground sm:text-4xl">
              Built around your process
            </h2>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              Standard tools force you to change your process to fit them. We do the opposite — we map your workflow first, then build a system that fits it.
            </p>
          </div>
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                title: "Systems integration",
                body: "Spreadsheets, inboxes and business software share information automatically. No duplicate entry.",
              },
              {
                title: "Request routing",
                body: "WhatsApp, email and web requests are captured and sent to the right person — no more inquiries lost in an inbox.",
              },
              {
                title: "Approval workflows",
                body: "Every step has a clear owner. Work moves between teams without stalling.",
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
            <h2 className="mt-5 font-heading text-3xl font-semibold leading-tight text-foreground sm:text-4xl">Your process, engineered.</h2>
          </div>
          <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
            <div>
              <h3 className="font-semibold text-foreground">No vendor lock-in</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">The systems we build belong to you.</p>
            </div>
            <div>
              <h3 className="font-semibold text-foreground">Human oversight</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Sensitive decisions go to a person. Automation handles the routine.</p>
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

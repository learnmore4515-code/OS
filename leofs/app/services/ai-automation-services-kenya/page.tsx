import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "AI Automation Services Kenya | Leo Pisha",
  description:
    "Leo Pisha offers AI automation services in Kenya: practical AI systems for document processing, information extraction and decision support — applied where it adds real operational value.",
  keywords: [
    "ai automation services kenya",
    "ai integration services kenya",
    "ai automation agency kenya",
    "artificial intelligence automation kenya",
  ],
  openGraph: {
    title: "AI Automation Services Kenya | Leo Pisha",
    description:
      "AI automation services in Kenya: document processing, information extraction and decision support for Kenyan businesses.",
    type: "website",
    url: "https://www.leopisha.co.ke/services/ai-automation-services-kenya",
  },
  alternates: {
    canonical: "https://www.leopisha.co.ke/services/ai-automation-services-kenya",
  },
};

export default function AIAutomationServicesKenyaPage() {
  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    serviceType: "AI Automation Services",
    provider: {
      "@type": "Organization",
      name: "Leo Pisha",
      url: "https://www.leopisha.co.ke",
    },
    areaServed: "KE",
    audience: {
      "@type": "Audience",
      audienceType: "Kenyan businesses looking for practical AI and automation",
    },
    description:
      "Practical AI systems for document processing, information extraction and decision support, applied where it adds real operational value.",
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://www.leopisha.co.ke/" },
      { "@type": "ListItem", position: 2, name: "Services", item: "https://www.leopisha.co.ke/services" },
      { "@type": "ListItem", position: 3, name: "AI Automation Services Kenya", item: "https://www.leopisha.co.ke/services/ai-automation-services-kenya" },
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
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent-soft">AI Automation · Kenya</p>
            <h1 className="mt-6 font-heading text-4xl font-semibold leading-[1.05] tracking-tight text-on-primary sm:text-5xl lg:text-[4rem]">
              AI Automation Services for Kenyan Businesses
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-on-primary/70">
              Leo Pisha builds practical AI systems for Kenyan companies — document processing, information extraction and decision support — applied where it adds real operational value, not just because it's fashionable.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="https://calendly.com/leopishaagency/new-meeting" className="inline-flex items-center justify-center bg-accent px-6 py-4 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-soft">Book a free consultation</Link>
              <Link href="/workflows" className="inline-flex items-center justify-center border border-white/25 px-6 py-4 text-sm font-semibold text-on-primary transition-colors hover:border-white/60 hover:bg-white/5">See example workflows <span className="ml-2" aria-hidden="true">&#8599;</span></Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-24" aria-labelledby="capabilities-heading">
        <div className="container-custom">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">What we build</p>
            <h2 id="capabilities-heading" className="mt-5 font-heading text-3xl font-semibold leading-tight text-foreground sm:text-4xl">
              Practical AI, not hype
            </h2>
          </div>
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                title: "Document processing",
                body: "Extract information from IDs, certificates and invoices. Route incomplete documents for review automatically.",
              },
              {
                title: "Information extraction",
                body: "Pull structured data from messages, emails and documents so your team doesn't enter it by hand.",
              },
              {
                title: "Decision support",
                body: "Route uncertain cases to a person with all the context they need to make a judgement call.",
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
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Our approach</p>
            <h2 className="mt-5 font-heading text-3xl font-semibold leading-tight text-foreground sm:text-4xl">AI where it adds value.</h2>
          </div>
          <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
            <div>
              <h3 className="font-semibold text-foreground">People stay in control</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Sensitive decisions go to a person. AI handles routine work, not judgement calls.</p>
            </div>
            <div>
              <h3 className="font-semibold text-foreground">You own it</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">The systems we build belong to you. No vendor lock-in.</p>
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
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">We will look at how it works today and tell you honestly whether AI is the right fix.</p>
          </div>
          <Link href="https://calendly.com/leopishaagency/new-meeting" className="inline-flex shrink-0 items-center justify-center bg-primary px-7 py-4 text-sm font-semibold text-on-primary transition-colors hover:bg-secondary">Book a free consultation <span className="ml-3" aria-hidden="true">&#8599;</span></Link>
        </div>
      </section>
    </>
  );
}

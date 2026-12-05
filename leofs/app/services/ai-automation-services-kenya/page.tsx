import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "AI Automation Services Kenya | Leo Pisha",
  description:
    "Leo Pisha offers practical AI automation services in Kenya: systems that read documents, extract information and support decisions for Kenyan businesses.",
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
  return (
    <main className="bg-background">
      <section className="border-b border-border bg-primary py-24 pt-32 text-on-primary sm:py-28 sm:pt-36">
        <div className="container-custom">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent-soft">AI Automation · Kenya</p>
            <h1 className="mt-6 font-heading text-4xl font-semibold leading-[1.05] tracking-tight text-on-primary sm:text-5xl lg:text-[4rem]">
              AI Automation Services for Kenyan Businesses
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-on-primary/70">
              Leo Pisha builds practical systems for Kenyan companies that read documents, pull out information and support decisions — applied where it adds real operational value.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="https://calendly.com/leopishaagency/new-meeting" className="inline-flex items-center justify-center bg-accent px-6 py-4 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-soft">Book a free consultation</Link>
              <Link href="/workflows" className="inline-flex items-center justify-center border border-white/25 px-6 py-4 text-sm font-semibold text-on-primary transition-colors hover:border-white/60 hover:bg-white/5">See example workflows <span className="ml-2" aria-hidden="true">&#8599;</span></Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-24" aria-labelledby="what-is-heading">
        <div className="container-custom">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">What this is</p>
            <h2 id="what-is-heading" className="mt-5 font-heading text-3xl font-semibold leading-tight text-foreground sm:text-4xl">
              Practical systems that read documents and extract information
            </h2>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              A lot of office work is reading documents and typing what is in them into another system. An ID, a certificate, an invoice, a message — someone opens it, reads it, and enters the details by hand.
            </p>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              We build systems that do the reading and extracting for you. A document comes in, the system pulls out the relevant information — names, dates, amounts, reference numbers — and puts it where it needs to go. A person still checks anything uncertain and makes the final decisions.
            </p>
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-muted/60 py-20 sm:py-24" aria-labelledby="services-heading">
        <div className="container-custom">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">What we build</p>
            <h2 id="services-heading" className="mt-5 font-heading text-3xl font-semibold leading-tight text-foreground sm:text-4xl">
              Practical uses for Kenyan businesses
            </h2>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              Concrete applications without the buzzwords.
            </p>
          </div>
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                title: "Document processing",
                body: "A system reads IDs, certificates and invoices, pulls out the details and flags anything incomplete for a person to review.",
              },
              {
                title: "Information extraction",
                body: "Structured data is pulled from messages, emails and documents so your team does not enter it by hand.",
              },
              {
                title: "Decision support",
                body: "Uncertain cases are routed to a person with all the context they need to make a judgement call.",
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

      <section className="py-20 sm:py-24" aria-labelledby="how-it-works-heading">
        <div className="container-custom">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">How we work</p>
            <h2 id="how-it-works-heading" className="mt-5 font-heading text-3xl font-semibold leading-tight text-foreground sm:text-4xl">
              Three steps from document to system
            </h2>
          </div>
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                title: "1. We look at your process",
                body: "We identify which documents your team reads and enters by hand, and where the information needs to go next.",
              },
              {
                title: "2. We build the system",
                body: "We build a system that extracts the information and routes it to the right place, with people checking anything uncertain.",
              },
              {
                title: "3. We hand it over",
                body: "You get a working system your team can run, with documentation, training and support.",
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

      <section className="border-y border-border bg-muted/60 py-20 sm:py-24" aria-labelledby="honest-heading">
        <div className="container-custom">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Honest note</p>
            <h2 id="honest-heading" className="mt-5 font-heading text-3xl font-semibold leading-tight text-foreground sm:text-4xl">
              Machines read, people decide
            </h2>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              These systems handle routine reading and extraction. Sensitive decisions, uncertain documents and exceptions still go to a person. If your situation does not need this, we will say so.
            </p>
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-24" aria-labelledby="faq-heading">
        <div className="container-custom">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Questions</p>
            <h2 id="faq-heading" className="mt-5 font-heading text-3xl font-semibold leading-tight text-foreground sm:text-4xl">
              Frequently asked questions
            </h2>
          </div>
          <div className="mt-10 space-y-6">
            { [
              {
                q: "Which documents can be processed?",
                a: "IDs, certificates, invoices and similar documents where structured information needs to be extracted and routed.",
              },
              {
                q: "Will this replace my staff?",
                a: "No. It handles routine reading and extraction. Your people handle decisions, exceptions and customer conversations.",
              },
              {
                q: "Do you sell off-the-shelf software?",
                a: "No. We build systems around your process. You own what we build, and there is no vendor lock-in.",
              },
            ].map((item, index) => (
              <div key={item.q} className="border-b border-border/70 pb-6">
                <p className="font-medium text-foreground">{item.q}</p>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.a}</p>
              </div>
            ))}
          </div>
          <div className="mt-16 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="https://calendly.com/leopishaagency/new-meeting" className="inline-flex shrink-0 items-center justify-center bg-primary px-7 py-4 text-sm font-semibold text-on-primary transition-colors hover:bg-secondary">Book a free consultation <span className="ml-3" aria-hidden="true">&#8599;</span></Link>
            <Link href="/workflows" className="inline-flex items-center justify-center px-8 py-3.5 border border-border-soft rounded-lg font-medium text-foreground hover:border-accent/50 hover:bg-accent/5 hover:text-accent transition-colors">View example workflows</Link>
          </div>
        </div>
      </section>
    </main>
  );
}

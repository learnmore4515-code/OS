import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Business Automation Company Nairobi | Leo Pisha",
  description:
    "Leo Pisha is a business automation company in Nairobi, Kenya. We build workflow systems that route requests, collect client documents and connect business tools for Kenyan companies.",
  keywords: [
    "business automation company nairobi",
    "automation company nairobi kenya",
    "business automation kenya",
    "nairobi automation company",
  ],
  openGraph: {
    title: "Business Automation Company Nairobi | Leo Pisha",
    description:
      "Nairobi business automation company: workflow systems, document collection, request routing and systems integration for Kenyan companies.",
    type: "website",
    url: "https://www.leopisha.co.ke/services/business-automation-nairobi",
  },
  alternates: {
    canonical: "https://www.leopisha.co.ke/services/business-automation-nairobi",
  },
};

export default function BusinessAutomationNairobiPage() {
  return (
    <main className="bg-background">
      <section className="border-b border-border bg-primary py-24 pt-32 text-on-primary sm:py-28 sm:pt-36">
        <div className="container-custom">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent-soft">Business Automation · Nairobi, Kenya</p>
            <h1 className="mt-6 font-heading text-4xl font-semibold leading-[1.05] tracking-tight text-on-primary sm:text-5xl lg:text-[4rem]">
              Business Automation Company in Nairobi
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-on-primary/70">
              Leo Pisha is a Nairobi-based automation company. We build systems that route requests, collect client documents and connect your business tools — so routine work stops getting stuck.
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
              A Nairobi-based company that builds automation systems
            </h2>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              Leo Pisha is based in Nairobi. We work with Kenyan companies whose teams spend too much time on repeatable office work — chasing documents, sorting inquiries, typing the same details into multiple systems and waiting on approvals.
            </p>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              We design and build systems that handle those steps automatically. A request is logged, routed to the right person, tracked until it is done, and connected to the tools you already use. Your team steps in only for decisions that need a person.
            </p>
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-muted/60 py-20 sm:py-24" aria-labelledby="services-heading">
        <div className="container-custom">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">What we build</p>
            <h2 id="services-heading" className="mt-5 font-heading text-3xl font-semibold leading-tight text-foreground sm:text-4xl">
              Systems for Nairobi businesses
            </h2>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              Each one targets a specific, common problem in Kenyan offices.
            </p>
          </div>
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                title: "Document collection workflows",
                body: "Request IDs, certificates and invoices automatically. The system tracks what arrives and follows up on anything still missing, so nothing waits on paperwork.",
              },
              {
                title: "Customer inquiry routing",
                body: "WhatsApp, email and web requests are captured and sent to the right person or team. No more inquiries lost in an inbox, and a reminder if nothing happens within the agreed time.",
              },
              {
                title: "Tool connections",
                body: "Spreadsheets, inboxes and business software share information automatically. When something changes in one place, it updates everywhere — no duplicate entry.",
              },
              {
                title: "Approval routing",
                body: "Every step has a clear owner. Work moves between teams with a visible status, so nothing stalls and no one has to chase a handoff.",
              },
              {
                title: "Custom process automation",
                body: "Built around how your Nairobi business actually operates, not off-the-shelf software you have to bend to.",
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
              Three steps from process to system
            </h2>
          </div>
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                title: "1. We look at your process",
                body: "We map how work moves through your business today — where it starts, where it waits and who touches it — before anything is built.",
              },
              {
                title: "2. We build the system",
                body: "We design and build the workflow that handles routine steps: requests, documents, approvals and connections between your tools.",
              },
              {
                title: "3. We hand it over",
                body: "You get a working system your team can run, with documentation, training and support so you are not left figuring it out alone.",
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

      <section className="border-y border-border bg-muted/60 py-20 sm:py-24" aria-labelledby="why-nairobi-heading">
        <div className="container-custom">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Nairobi-based</p>
            <h2 id="why-nairobi-heading" className="mt-5 font-heading text-3xl font-semibold leading-tight text-foreground sm:text-4xl">
              We understand how Kenyan businesses operate
            </h2>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              We are based in Nairobi and work with companies across Kenya. We understand the practical realities — WhatsApp as a business channel, the documents Kenyan clients and partners exchange, and the way offices here actually run. That context shapes the systems we build.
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
                q: "Do you only work with Nairobi businesses?",
                a: "We are based in Nairobi but serve companies across Kenya. Most of our work is done remotely after an initial discussion.",
              },
              {
                q: "Will this replace my staff?",
                a: "No. It handles routine steps. Your people handle decisions, exceptions and customer conversations.",
              },
              {
                q: "How long does it take?",
                a: "It depends on the process. We establish the scope before agreeing to a delivery plan, so you know the timeline before anything is built.",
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

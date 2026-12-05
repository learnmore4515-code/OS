import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Business Process Automation Kenya | Leo Pisha",
  description:
    "Leo Pisha designs business process automation systems for Kenyan companies. We build request routing, document collection, approval management and tool connections so routine work stops getting stuck.",
  keywords: [
    "business process automation kenya",
    "business automation company nairobi",
    "process automation kenya",
    "bpa kenya",
  ],
  openGraph: {
    title: "Business Process Automation Kenya | Leo Pisha",
    description:
      "Business process automation in Kenya: request routing, document collection, approval management and systems integration.",
    type: "website",
    url: "https://www.leopisha.co.ke/services/business-process-automation",
  },
  alternates: {
    canonical: "https://www.leopisha.co.ke/services/business-process-automation",
  },
};

export default function BusinessProcessAutomationPage() {
  return (
    <main className="bg-background">
      <section className="border-b border-border bg-primary py-24 pt-32 text-on-primary sm:py-28 sm:pt-36">
        <div className="container-custom">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent-soft">Business Process Automation · Kenya</p>
            <h1 className="mt-6 font-heading text-4xl font-semibold leading-[1.05] tracking-tight text-on-primary sm:text-5xl lg:text-[4rem]">
              Business Process Automation for Kenyan Companies
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-on-primary/70">
              Leo Pisha designs systems that handle repeatable office work — routing requests, collecting documents, managing approvals and connecting your tools — so your team stops chasing paperwork.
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
              Business process automation means a system handles the repeatable steps
            </h2>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              Most offices run on repeatable work. A client sends an ID. An invoice arrives by email. A purchase request needs a manager's sign-off. These steps happen again and again, usually by hand: someone opens an inbox, forwards a message, makes a phone call, types the same details into a spreadsheet, then follows up when nothing happens.
            </p>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              Business process automation means designing a system that handles those steps for you. A request comes in, the system logs it, reminds the right person, collects any missing documents, routes it for approval and records what happened. Your team only steps in for decisions that actually need a person.
            </p>
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-muted/60 py-20 sm:py-24" aria-labelledby="problems-heading">
        <div className="container-custom">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">The problems we fix</p>
            <h2 id="problems-heading" className="mt-5 font-heading text-3xl font-semibold leading-tight text-foreground sm:text-4xl">
              Five everyday bottlenecks
            </h2>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              These are the situations we see most often in Kenyan offices. If one sounds familiar, it is probably worth automating.
            </p>
          </div>
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                title: "Missing documents stall work",
                body: "A client needs to send an ID, certificate or invoice. Today someone chases them by phone and email. We build a request and reminder flow so the document is collected and tracked automatically. Nothing waits on paperwork.",
              },
              {
                title: "Inquiries sit in an inbox",
                body: "WhatsApp, email and web requests arrive but someone sorts and assigns them by hand. We capture them and route them to the right person, with a reminder if nothing happens within the agreed time.",
              },
              {
                title: "Data entered twice",
                body: "The same customer details get typed into spreadsheets, inboxes and business software. We connect your tools so information updates once, everywhere — no retyping, no mismatched records.",
              },
              {
                title: "Approvals stall between teams",
                body: "Work passes between departments but no one owns the handoff, so it stalls and no one knows where it is. We give every step a clear owner and a visible status.",
              },
              {
                title: "Off-the-shelf software does not fit",
                body: "Standard tools force you to change your process to fit them. We build a system around how your business actually works, not the other way around.",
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
                body: "We map how work moves through your business today — where it starts, where it waits and who touches it. This happens before anything is built.",
              },
              {
                title: "2. We build the system",
                body: "We design and build the workflow that handles the routine steps automatically — requests, documents, approvals and tool connections.",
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

      <section className="border-y border-border bg-muted/60 py-20 sm:py-24" aria-labelledby="honest-heading">
        <div className="container-custom">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Honest note</p>
            <h2 id="honest-heading" className="mt-5 font-heading text-3xl font-semibold leading-tight text-foreground sm:text-4xl">
              Automation is not right for every process
            </h2>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              Some work is too irregular, too sensitive or too low-volume to automate. If your process is better left manual, we will tell you that instead of selling you a system you do not need.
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
                q: "Which processes can be automated?",
                a: "Anything repeatable: document collection, request routing, approvals and syncing data between tools. If your team does the same steps over and over, it is a candidate.",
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

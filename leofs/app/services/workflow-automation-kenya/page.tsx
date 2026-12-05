import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Workflow Automation Company Kenya | Leo Pisha",
  description:
    "Leo Pisha is a workflow automation company in Kenya. We build systems that route requests, collect documents, manage approvals and connect your tools so routine work stops getting stuck.",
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
  return (
    <main className="bg-background">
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

      <section className="py-20 sm:py-24" aria-labelledby="what-is-heading">
        <div className="container-custom">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">What this is</p>
            <h2 id="what-is-heading" className="mt-5 font-heading text-3xl font-semibold leading-tight text-foreground sm:text-4xl">
              Workflow automation means work moves without being chased
            </h2>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              In most offices, work moves by memory and follow-up. Someone sends a request, then remembers to check on it. Someone forwards an email, then hopes the right person saw it. Approvals depend on who is in the office and who has seen the message.
            </p>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              Workflow automation means designing a system that handles the movement of work for you. A request is logged when it arrives, routed to the right person, tracked until it is done, and connected to the tools you already use. Everyone can see where each item is and who it is waiting on.
            </p>
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-muted/60 py-20 sm:py-24" aria-labelledby="problems-heading">
        <div className="container-custom">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">The problems we fix</p>
            <h2 id="problems-heading" className="mt-5 font-heading text-3xl font-semibold leading-tight text-foreground sm:text-4xl">
              Five workflow bottlenecks
            </h2>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              Common situations in Kenyan offices where work gets stuck.
            </p>
          </div>
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                title: "Requests sit in an inbox",
                body: "WhatsApp, email and web requests arrive but someone sorts and assigns them by hand. We capture them and route them to the right person, with a reminder if nothing happens within the agreed time.",
              },
              {
                title: "Missing documents stall work",
                body: "Teams chase IDs, certificates and invoices by phone and email. We build a request and reminder flow so nothing waits on paperwork.",
              },
              {
                title: "Data entered twice",
                body: "The same customer details get typed into spreadsheets, inboxes and business software. We connect your tools so information updates once, everywhere.",
              },
              {
                title: "Approvals stall between teams",
                body: "Work crosses departments but no one owns the handoff. We give every step a clear owner and a visible status.",
              },
              {
                title: "Off-the-shelf software does not fit",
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

      <section className="py-20 sm:py-24" aria-labelledby="how-it-works2-heading">
        <div className="container-custom">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">How we work</p>
            <h2 id="how-it-works2-heading" className="mt-5 font-heading text-3xl font-semibold leading-tight text-foreground sm:text-4xl">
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

      <section className="border-y border-border bg-muted/60 py-20 sm:py-24" aria-labelledby="why-leo-pisha-heading">
        <div className="container-custom">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Why Leo Pisha</p>
            <h2 id="why-leo-pisha-heading" className="mt-5 font-heading text-3xl font-semibold leading-tight text-foreground sm:text-4xl">
              Engineered for your process
            </h2>
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            { [
              {
                title: "Human oversight",
                body: "Sensitive decisions, uncertain documents and exceptions go to a person.",
              },
              {
                title: "You own it",
                body: "The systems we build belong to you. No vendor lock-in.",
              },
              {
                title: "Visible execution",
                body: "Every step has a clear owner and known status.",
              },
              {
                title: "Kenya-based",
                body: "We understand how Kenyan businesses actually operate.",
              },
            ].map((item, index) => (
              <div key={item.title} className="border border-border rounded-lg p-6">
                <h3 className="font-semibold text-foreground">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
              </div>
            ))}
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
                q: "Which workflows can be automated?",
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

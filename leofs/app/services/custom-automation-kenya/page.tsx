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
  return (
    <main className="bg-background">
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

      <section className="py-20 sm:py-24" aria-labelledby="what-is-heading">
        <div className="container-custom">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">What this is</p>
            <h2 id="what-is-heading" className="mt-5 font-heading text-3xl font-semibold leading-tight text-foreground sm:text-4xl">
              Automation built around your actual process
            </h2>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              Off-the-shelf software assumes every business works the same way. It forces your team to change how they work to fit the tool — spreadsheets as workarounds, manual steps around the edges, processes that do not quite match reality.
            </p>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              We do the opposite. We look at how your business actually works, then build a system that fits it. The requests, documents, approvals and tool connections are designed around your process, not the other way around.
            </p>
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-muted/60 py-20 sm:py-24" aria-labelledby="what-we-build-heading">
        <div className="container-custom">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">What we build</p>
            <h2 id="what-we-build-heading" className="mt-5 font-heading text-3xl font-semibold leading-tight text-foreground sm:text-4xl">
              Custom systems for Kenyan businesses
            </h2>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              Each one is built around how your business operates.
            </p>
          </div>
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                title: "Systems integration",
                body: "Spreadsheets, inboxes and business software share information automatically. When something changes in one place, it updates everywhere — no duplicate entry.",
              },
              {
                title: "Request routing",
                body: "WhatsApp, email and web requests are captured and sent to the right person or team. No more inquiries lost in an inbox.",
              },
              {
                title: "Approval workflows",
                body: "Every step has a clear owner. Work moves between teams with a visible status, so nothing stalls.",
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
                body: "We design and build a system around your actual process, your tools and how your team makes decisions.",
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
              Your process, engineered
            </h2>
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            { [
              {
                title: "No vendor lock-in",
                body: "The systems we build belong to you.",
              },
              {
                title: "Human oversight",
                body: "Sensitive decisions go to a person. Automation handles the routine.",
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
                q: "Why not use off-the-shelf software?",
                a: "Standard tools force you to change your process to fit them. We build around your process instead.",
              },
              {
                q: "Will this replace my staff?",
                a: "No. It handles routine steps. Your people handle decisions, exceptions and customer conversations.",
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

import Link from "next/link";

const capabilities = [
  {
    number: "01",
    title: "Missing client documents stall your work",
    problem: "Your team spends hours tracking down client files — IDs, certificates, invoices — calling and emailing clients repeatedly to get what is missing.",
    system: "A workflow that requests documents, tracks what arrives, checks completeness and follows up automatically on anything still missing.",
    outcome: "Documents move through your business without manual follow-up.",
    parts: ["Document requests and reminders", "Completeness checks", "Automatic follow-ups", "Status visibility"],
  },
  {
    number: "02",
    title: "Customer inquiries sit in an inbox",
    problem: "Customer inquiries arrive by WhatsApp, email and web form. Someone has to read, sort and assign every one manually, so inquiries sit in an inbox until someone remembers them.",
    system: "Inquiries are captured, sorted and routed to the right person or team automatically, with a reminder if nothing happens within the agreed time.",
    outcome: "No inquiry sits unanswered or forgotten.",
    parts: ["WhatsApp, email and web intake", "Automatic sorting and routing", "Overdue reminders", "Request tracking"],
  },
  {
    number: "03",
    title: "Data entered twice across systems",
    problem: "The same customer or order details are typed into spreadsheets, inboxes and business software manually because your tools do not share information.",
    system: "Your tools share information automatically. When something changes in one place, it updates everywhere it needs to — no retyping, no mismatched records.",
    outcome: "No duplicate entry, no mismatched records.",
    parts: ["Tool connections", "Data syncing", "Duplicate checks", "Status reporting"],
  },
  {
    number: "04",
    title: "Approvals stall between teams",
    problem: "Work passes between people and departments but no one owns the whole thing — so it stalls, and no one knows exactly where it is.",
    system: "Every step has a clear owner and a known status. Everyone can see the status of each item, what is waiting on whom, and what needs attention.",
    outcome: "Work keeps moving with one person accountable at each step.",
    parts: ["Clear ownership at each step", "Hand-off tracking", "Process visibility", "Accountability"],
  },
  {
    number: "05",
    title: "Off-the-shelf software does not fit your process",
    problem: "Standard software does not match how your business works, so your team works around it with spreadsheets and manual steps.",
    system: "A system built around your actual process, your tools and how your team makes decisions — not off-the-shelf configuration you have to bend to.",
    outcome: "Software that fits your business, not the other way around.",
    parts: ["Process review", "Custom system build", "Testing and training", "Handover and support"],
  },
];

export function ServicesPage() {
  return (
    <main className="bg-background">
      <section className="border-b border-border bg-primary py-24 pt-32 text-on-primary sm:py-28 sm:pt-36">
        <div className="container-custom">
          <div className="grid gap-12 lg:grid-cols-[1fr_0.82fr] lg:items-end">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent-soft">Business automation consultancy · Kenya</p>
              <h1 className="mt-6 font-heading text-4xl font-semibold leading-[1.05] tracking-tight text-on-primary sm:text-5xl lg:text-[4rem]">
                Systems that run your routine operations
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-on-primary/70">
                Leo Pisha builds systems that collect client documents, route customer inquiries, connect your business tools and follow up on stuck work — so your team only steps in for decisions that need them.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href="https://calendly.com/leopishaagency/new-meeting" className="inline-flex items-center justify-center bg-accent px-6 py-4 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-soft">Book a free consultation</Link>
                <Link href="/workflows" className="inline-flex items-center justify-center border border-white/25 px-6 py-4 text-sm font-semibold text-on-primary transition-colors hover:border-white/60 hover:bg-white/5">See example workflows <span className="ml-2" aria-hidden="true">&#8599;</span></Link>
              </div>
            </div>
            <aside className="border-l border-white/20 pl-6 lg:pl-8">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent-soft">How we work</p>
              <ol className="mt-5 space-y-4">
                {[
                  ["We look at your process", "We map how work moves through your business today — where it starts, where it waits and who touches it."],
                  ["We build the system", "We design and build the workflow that handles the routine steps automatically, before writing a line of code you do not need."],
                  ["We hand it over", "You get a working system your team can run, with training and support so you are not left figuring it out alone."],
                ].map(([title, description], index) => (
                  <li key={title} className="grid grid-cols-[1.7rem_1fr] gap-3">
                    <span className="pt-0.5 text-xs font-semibold tabular-nums text-accent-soft">0{index + 1}</span>
                    <div><p className="text-sm font-semibold text-on-primary">{title}</p><p className="mt-1 text-sm leading-relaxed text-on-primary/55">{description}</p></div>
                  </li>
                ))}
              </ol>
              <p className="mt-5 text-xs text-on-primary/40">An engineering-led approach, not off-the-shelf software.</p>
            </aside>
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-24" aria-labelledby="capabilities-heading">
        <div className="container-custom">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">What we build</p>
            <h2 id="capabilities-heading" className="mt-5 font-heading text-3xl font-semibold leading-tight text-foreground sm:text-4xl">
              Five problems we solve, one engineering approach.
            </h2>
            <p className="mt-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
              Each one starts with a real business problem your team faces today — not with software we want to sell you.
            </p>
          </div>
          <div className="mt-12 border-t border-border">
            {capabilities.map((capability) => (
              <article key={capability.number} className="grid gap-5 border-b border-border py-9 lg:grid-cols-[3rem_1fr_2fr] lg:gap-8 lg:py-10">
                <p className="text-sm font-semibold tabular-nums text-accent">{capability.number}</p>
                <div>
                  <h3 className="font-heading text-2xl font-semibold leading-snug text-foreground">{capability.title}</h3>
                  <Link href="/workflows" className="mt-4 inline-flex items-center border-b border-accent pb-1 text-sm font-semibold text-accent hover:text-foreground">See how it works <span className="ml-2" aria-hidden="true">&#8599;</span></Link>
                </div>
                <div>
                  <div>
                    <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">The problem</p>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{capability.problem}</p>
                  </div>
                  <div className="mt-6">
                    <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">What we build</p>
                    <p className="mt-2 text-sm leading-relaxed text-foreground/80">{capability.system}</p>
                  </div>
                  <div className="mt-6">
                    <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">The result</p>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{capability.outcome}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-24" aria-labelledby="services-heading">
        <div className="container-custom">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Our services</p>
            <h2 id="services-heading" className="mt-5 font-heading text-3xl font-semibold leading-tight text-foreground sm:text-4xl">
              Dedicated service pages
            </h2>
            <p className="mt-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
              Each service has its own page with the full detail. Choose the one that matches your situation.
            </p>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                title: "Business Process Automation Kenya",
                href: "/services/business-process-automation",
                summary: "Request routing, document collection, approval management and systems integration.",
              },
              {
                title: "Business Automation Company Nairobi",
                href: "/services/business-automation-nairobi",
                summary: "Workflow systems for Nairobi businesses — request routing, document collection and tool connections.",
              },
              {
                title: "AI Agency Kenya",
                href: "/services/ai-agency-kenya",
                summary: "Practical AI systems for document processing, information extraction and decision support.",
              },
              {
                title: "AI Automation Services Kenya",
                href: "/services/ai-automation-services-kenya",
                summary: "AI-powered document processing, extraction and decision support applied where it adds value.",
              },
              {
                title: "Workflow Automation Company Kenya",
                href: "/services/workflow-automation-kenya",
                summary: "Systems that route requests, collect documents, manage approvals and connect your tools.",
              },
              {
                title: "Custom Automation Solutions Kenya",
                href: "/services/custom-automation-kenya",
                summary: "Automation built around your actual process — not off-the-shelf software you bend to.",
              },
            ].map((service) => (
              <article key={service.title} className="border border-border rounded-lg p-6 hover:border-accent/50 transition-colors">
                <Link href={service.href} className="font-heading font-semibold text-lg text-foreground hover:text-accent transition-colors">{service.title}</Link>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{service.summary}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-muted/60 py-16 sm:py-20">
        <div className="container-custom grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Risk reduction</p>
            <h2 className="mt-5 font-heading text-3xl font-semibold leading-tight text-foreground sm:text-4xl">You keep control.</h2>
          </div>
          <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
            <div><h3 className="font-semibold text-foreground">Human oversight on edge cases</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">Sensitive decisions, uncertain documents and exceptions go to a person. Automation handles routine work, not judgement calls.</p></div>
            <div><h3 className="font-semibold text-foreground">Full client ownership</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">The systems we build belong to you. No proprietary black boxes, no vendor lock-in.</p></div>
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-24">
        <div className="container-custom flex flex-col gap-7 border-t border-border pt-10 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Start with one process</p>
            <h2 className="mt-5 font-heading text-3xl font-semibold leading-tight text-foreground sm:text-4xl">Bring us the work your team handles manually.</h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">We will look at how it works today, show you what can be automated, and tell you honestly whether it is worth doing.</p>
          </div>
          <Link href="https://calendly.com/leopishaagency/new-meeting" className="inline-flex shrink-0 items-center justify-center bg-primary px-7 py-4 text-sm font-semibold text-on-primary transition-colors hover:bg-secondary">Book a free consultation <span className="ml-3" aria-hidden="true">&#8599;</span></Link>
        </div>
      </section>
    </main>
  );
}

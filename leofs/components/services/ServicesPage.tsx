import Link from "next/link";

const capabilities = [
  {
    number: "01",
    title: "Documents that move on their own",
    problem: "Your team spends hours chasing missing documents — IDs, certificates, invoices, supporting files — asking the same questions over and over by phone and email.",
    system: "A workflow that requests what's needed, tracks what arrives, checks it's complete, and follows up automatically on anything still missing.",
    outcome: "Documents flow through your business without someone chasing them by hand.",
    parts: ["Document requests and reminders", "Completeness checks", "Automatic follow-ups", "Status visibility"],
  },
  {
    number: "02",
    title: "Requests that reach the right person",
    problem: "Requests arrive by email, web form and phone, and someone has to read, sort and assign every one by hand — so things sit in an inbox until someone remembers them.",
    system: "Requests are captured, sorted and routed to the right person or team automatically, with a reminder if nothing happens within the agreed time.",
    outcome: "Nothing gets lost or forgotten sitting in an inbox.",
    parts: ["Email and form intake", "Automatic sorting and routing", "Overdue reminders", "Request tracking"],
  },
  {
    number: "03",
    title: "Your tools talking to each other",
    problem: "The same customer or order details get typed into two or three different systems by hand — spreadsheets, inboxes, business software — because they don't talk to each other.",
    system: "Your tools share information automatically. When something changes in one place, it updates everywhere it needs to, without anyone retyping it.",
    outcome: "No duplicate entry, no mismatched records, no manual reconciliation.",
    parts: ["Tool connections", "Data syncing", "Duplicate checks", "Status reporting"],
  },
  {
    number: "04",
    title: "Work that crosses teams without stalling",
    problem: "Work passes between people and departments, but no one owns the whole thing — so it stalls, and no one knows exactly where it is.",
    system: "Every step has a clear owner and a known status. Everyone can see where things stand, what's waiting on whom, and what needs attention.",
    outcome: "Work keeps moving, with one person accountable at each step.",
    parts: ["Clear ownership at each step", "Hand-off tracking", "Process visibility", "Accountability"],
  },
  {
    number: "05",
    title: "Software built around your actual process",
    problem: "Off-the-shelf software doesn't quite fit how your business works, so your team works around it with spreadsheets and manual steps.",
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
                Your team stops chasing paperwork by hand.
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-on-primary/70">
                Leo Pisha builds the systems that run your routine work — collecting information, routing requests, connecting your tools and following up on what's stuck — so your people only step in for decisions that need them.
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
                  ["We build the system", "We design and build the workflow that handles the routine steps automatically, before writing a line of code you don't need."],
                  ["We hand it over", "You get a working system your team can run, with training and support so you're not left figuring it out alone."],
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

      <section className="border-y border-border bg-muted/60 py-16 sm:py-20">
        <div className="container-custom grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Not off-the-shelf software</p>
            <h2 className="mt-5 font-heading text-3xl font-semibold leading-tight text-foreground sm:text-4xl">Built around your work.</h2>
          </div>
          <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
            <div><h3 className="font-semibold text-foreground">Fits your process</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">Systems designed around how your business actually operates — not generic software you have to bend to.</p></div>
            <div><h3 className="font-semibold text-foreground">People stay in control</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">Sensitive decisions, uncertain documents and exceptions go to a person. Automation handles the routine, not the judgement calls.</p></div>
            <div><h3 className="font-semibold text-foreground">You can see what's happening</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">Every step has a clear owner and a known status, so you're never wondering where something is.</p></div>
            <div><h3 className="font-semibold text-foreground">You own it</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">The systems we build belong to you. No proprietary black boxes, no vendor lock-in.</p></div>
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-24">
        <div className="container-custom flex flex-col gap-7 border-t border-border pt-10 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Start with one process</p>
            <h2 className="mt-5 font-heading text-3xl font-semibold leading-tight text-foreground sm:text-4xl">Bring us the work your team is tired of chasing.</h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">We'll look at how it works today, show you what can be automated, and tell you honestly whether it's worth doing.</p>
          </div>
          <Link href="https://calendly.com/leopishaagency/new-meeting" className="inline-flex shrink-0 items-center justify-center bg-primary px-7 py-4 text-sm font-semibold text-on-primary transition-colors hover:bg-secondary">Book a free consultation <span className="ml-3" aria-hidden="true">&#8599;</span></Link>
        </div>
      </section>
    </main>
  );
}

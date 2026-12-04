import Link from "next/link";

const capabilities = [
  {
    number: "01",
    title: "Business process automation",
    problem: "Work stalls between teams because triggers, approvals and handoffs depend on someone remembering the next step.",
    system: "Multi-step processes with conditional logic, approval routing, exception handling and background execution that run without manual coordination.",
    outcome: "Routine work moves forward on its own, with people only stepping in for decisions that need judgment.",
    parts: ["Triggers and conditional logic", "Approval routing", "Exception handling", "Background execution"],
  },
  {
    number: "02",
    title: "AI-powered business systems",
    problem: "Information is locked in documents, messages and records that someone has to read, classify and act on by hand.",
    system: "Practical AI for information processing, classification, extraction, decision support and knowledge retrieval — applied where it adds real operational value.",
    outcome: "Your team spends less time processing information and more time making decisions.",
    parts: ["Information processing", "Classification and extraction", "Decision support", "Knowledge retrieval"],
  },
  {
    number: "03",
    title: "Systems integration",
    problem: "The same information is copied between spreadsheets, inboxes and business applications because tools do not talk to each other.",
    system: "Connections between business applications, databases, APIs and existing software so information moves reliably across your stack.",
    outcome: "Data stays consistent across systems without duplicate entry or manual reconciliation.",
    parts: ["API and application connections", "Data mapping and validation", "Duplicate and mismatch checks", "Status reporting"],
  },
  {
    number: "04",
    title: "Operational workflow engineering",
    problem: "Work crosses people, departments and applications but no one owns the end-to-end process.",
    system: "Designed systems that coordinate work across teams, with clear ownership, hand-off points and visibility into where things stand.",
    outcome: "Every step in the process has a defined owner and a known status.",
    parts: ["Cross-team coordination", "Hand-off design", "Process visibility", "Ownership mapping"],
  },
  {
    number: "05",
    title: "Custom automation systems",
    problem: "Standard software cannot handle your specific process, so workarounds and spreadsheets fill the gaps.",
    system: "Tailored automation built around your actual process, tools and decision rules — not off-the-shelf configuration.",
    outcome: "A system that fits how your business actually operates.",
    parts: ["Process analysis", "Custom system design", "Build and testing", "Handover and support"],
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
                Intelligent automation systems for business operations.
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-on-primary/70">
                Leo Pisha engineers automation systems that eliminate operational bottlenecks, connect disconnected business applications and automate complex multi-step workflows.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href="https://calendly.com/leopishaagency/new-meeting" className="inline-flex items-center justify-center bg-accent px-6 py-4 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-soft">Start a conversation</Link>
                <Link href="/workflows" className="inline-flex items-center justify-center border border-white/25 px-6 py-4 text-sm font-semibold text-on-primary transition-colors hover:border-white/60 hover:bg-white/5">See example workflows <span className="ml-2" aria-hidden="true">&#8599;</span></Link>
              </div>
            </div>
            <aside className="border-l border-white/20 pl-6 lg:pl-8">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent-soft">How we work</p>
              <ol className="mt-5 space-y-4">
                {[
                  ["Understand the process", "We map how work actually moves through your business."],
                  ["Engineer the system", "We design triggers, logic, integrations and exception paths before building."],
                  ["Prove it works", "We test realistic scenarios and verify failure handling before handover."],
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
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">What we engineer</p>
            <h2 id="capabilities-heading" className="mt-5 font-heading text-3xl font-semibold leading-tight text-foreground sm:text-4xl">
              Five capabilities, one engineering approach.
            </h2>
            <p className="mt-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
              Each engagement is designed around a specific business process, the systems already in use and the decisions that must remain with your team.
            </p>
          </div>
          <div className="mt-12 border-t border-border">
            {capabilities.map((capability) => (
              <article key={capability.number} className="grid gap-5 border-b border-border py-9 lg:grid-cols-[3rem_1fr_2fr] lg:gap-8 lg:py-10">
                <p className="text-sm font-semibold tabular-nums text-accent">{capability.number}</p>
                <div>
                  <h3 className="font-heading text-2xl font-semibold leading-snug text-foreground">{capability.title}</h3>
                  <Link href="/workflows" className="mt-4 inline-flex items-center border-b border-accent pb-1 text-sm font-semibold text-accent hover:text-foreground">See example flows <span className="ml-2" aria-hidden="true">&#8599;</span></Link>
                </div>
                <div>
                  <div>
                    <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">The business problem</p>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{capability.problem}</p>
                  </div>
                  <div className="mt-6">
                    <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">What we engineer</p>
                    <p className="mt-2 text-sm leading-relaxed text-foreground/80">{capability.system}</p>
                  </div>
                  <div className="mt-6">
                    <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">Intended outcome</p>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{capability.outcome}</p>
                    <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2 border-t border-border pt-4">
                      {capability.parts.map((part) => (
                        <li key={part} className="text-xs text-muted-foreground">{part}</li>
                      ))}
                    </ul>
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
            <h2 className="mt-5 font-heading text-3xl font-semibold leading-tight text-foreground sm:text-4xl">Engineered for your process.</h2>
          </div>
          <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
            <div><h3 className="font-semibold text-foreground">Built around your work</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">Systems designed around your actual process, tools and decision rules — not generic software configuration.</p></div>
            <div><h3 className="font-semibold text-foreground">People stay in control</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">Sensitive decisions, uncertain documents and exceptional cases are routed for human review.</p></div>
            <div><h3 className="font-semibold text-foreground">Visible execution</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">Execution history, alerts and recovery paths make the process observable.</p></div>
            <div><h3 className="font-semibold text-foreground">No vendor lock-in</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">You own the systems we build. Production-grade tools, no proprietary black boxes.</p></div>
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-24">
        <div className="container-custom flex flex-col gap-7 border-t border-border pt-10 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Start with one process</p>
            <h2 className="mt-5 font-heading text-3xl font-semibold leading-tight text-foreground sm:text-4xl">Bring us the work your team is tired of chasing.</h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">We will establish how it works today, which systems are involved and whether automation is the right way to improve it.</p>
          </div>
          <Link href="https://calendly.com/leopishaagency/new-meeting" className="inline-flex shrink-0 items-center justify-center bg-primary px-7 py-4 text-sm font-semibold text-on-primary transition-colors hover:bg-secondary">Start a conversation <span className="ml-3" aria-hidden="true">&#8599;</span></Link>
        </div>
      </section>
    </main>
  );
}

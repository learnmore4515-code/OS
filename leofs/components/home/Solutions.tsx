import Link from "next/link";

const capabilities = [
  {
    number: "01",
    title: "Business workflow automation",
    problem: "Work stalls between teams because triggers, approvals and handoffs depend on someone remembering the next step.",
    system: "Multi-step processes with conditional logic, approval routing, exception handling and background execution that run without manual coordination.",
    outcome: "Routine work moves forward on its own, with people only stepping in for decisions that need judgment.",
    link: "/services",
    linkLabel: "See business workflow automation",
  },
  {
    number: "02",
    title: "Cross-system integrations",
    problem: "The same information is copied between spreadsheets, inboxes and business applications because tools do not talk to each other.",
    system: "Connections between the business applications, databases and APIs you already use, so information moves reliably across your stack.",
    outcome: "Data stays consistent across systems without duplicate entry or manual reconciliation.",
    link: "/services",
    linkLabel: "See cross-system integrations",
  },
  {
    number: "03",
    title: "Document and information processing",
    problem: "Information is locked in documents, messages and records that someone has to read, classify and act on by hand.",
    system: "Capture, validation, extraction and routing of incoming documents and records, using AI where it adds real operational value — not automatically.",
    outcome: "Your team spends less time processing information and more time making decisions.",
    link: "/services",
    linkLabel: "See document and information processing",
  },
  {
    number: "04",
    title: "Operational workflow engineering",
    problem: "Work crosses people, departments and applications but no one owns the end-to-end process.",
    system: "Designed systems that coordinate work across teams, with clear ownership, hand-off points and visibility into where things stand.",
    outcome: "Every step in the process has a defined owner and a known status.",
    link: "/services",
    linkLabel: "See operational workflow engineering",
  },
  {
    number: "05",
    title: "Custom automation systems",
    problem: "Standard software cannot handle your specific process, so workarounds and spreadsheets fill the gaps.",
    system: "Tailored automation built around your actual process, tools and decision rules — not off-the-shelf configuration you have to bend to.",
    outcome: "A system that fits how your business actually operates.",
    link: "/services",
    linkLabel: "See custom automation systems",
  },
];

export function Solutions() {
  return (
    <section id="what-we-build" className="bg-card py-20 sm:py-24" aria-labelledby="solutions-heading">
      <div className="container-custom">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">What Leo Pisha builds</p>
          <h2 id="solutions-heading" className="mt-5 font-heading text-3xl font-semibold leading-tight text-foreground sm:text-4xl">
            Engineered automation, not off-the-shelf software.
          </h2>
          <p className="mt-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
            We design and build automation systems around real business operations — connecting your tools, coordinating work and eliminating manual bottlenecks.
          </p>
        </div>
        <div className="mt-12 border-t border-border">
          {capabilities.map((item) => (
            <article key={item.number} className="grid gap-5 border-b border-border py-8 lg:grid-cols-[4rem_0.8fr_1fr_1fr] lg:gap-8 lg:py-10">
              <p className="text-sm font-semibold tabular-nums text-accent">{item.number}</p>
              <h3 className="max-w-xs font-heading text-2xl font-semibold leading-snug text-foreground">{item.title}</h3>
              <div>
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">The problem</p>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">{item.problem}</p>
              </div>
              <div>
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">What we engineer</p>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-foreground/80">{item.system}</p>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">{item.outcome}</p>
              </div>
              <Link href={item.link} className="mt-4 inline-flex items-center border-b border-accent pb-1 text-sm font-semibold text-accent transition-colors hover:text-foreground">
                {item.linkLabel} <span className="ml-2" aria-hidden="true">&#8599;</span>
              </Link>
            </article>
          ))}
        </div>
        <div className="mt-8">
          <Link href="/services" className="inline-flex items-center text-sm font-semibold text-foreground transition-colors hover:text-accent">
            Explore all capabilities <span className="ml-2">&#8594;</span>
          </Link>
        </div>
      </div>
    </section>
  );
}

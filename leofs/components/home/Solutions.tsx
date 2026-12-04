import Link from "next/link";

const systems = [
  {
    number: "01",
    title: "Document collection and checking",
    problem: "Your team repeatedly asks for the same missing forms, IDs, certificates or supporting files.",
    system: "A workflow requests the required items, tracks what arrives, checks completeness and follows up on outstanding documents.",
    link: "/workflows#document-collection",
    linkLabel: "See the document workflow",
  },
  {
    number: "02",
    title: "Request intake and routing",
    problem: "Requests arrive through different channels and need someone to read, sort and assign each one.",
    system: "A workflow captures the request, classifies it, creates or updates the record and sends it to the right person or queue.",
    link: "/workflows#request-routing",
    linkLabel: "See the intake workflow",
  },
  {
    number: "03",
    title: "Follow-ups and approvals",
    problem: "Tasks stall because reminders, approvals and escalations depend on someone remembering the next step.",
    system: "A workflow tracks due dates, sends the right reminder, escalates overdue items and records the decision or response.",
    link: "/workflows#approvals",
    linkLabel: "See the approval workflow",
  },
];

export function Solutions() {
  return (
    <section id="what-we-build" className="bg-card py-20 sm:py-24" aria-labelledby="solutions-heading">
      <div className="container-custom">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">What Leo Pisha builds</p>
          <h2 id="solutions-heading" className="mt-5 font-heading text-3xl font-semibold leading-tight text-foreground sm:text-4xl">
            Not another dashboard. A system that moves the work forward.
          </h2>
          <p className="mt-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
            We build the workflow behind the screen: the triggers, checks, messages, handoffs and updates that keep an operation moving.
          </p>
        </div>
        <div className="mt-12 border-t border-border">
          {systems.map((item) => (
            <article key={item.number} className="grid gap-5 border-b border-border py-8 lg:grid-cols-[4rem_0.8fr_1fr_1fr] lg:gap-8 lg:py-10">
              <p className="text-sm font-semibold tabular-nums text-accent">{item.number}</p>
              <h3 className="max-w-xs font-heading text-2xl font-semibold leading-snug text-foreground">{item.title}</h3>
              <div>
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">The problem</p>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">{item.problem}</p>
              </div>
              <div>
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">The system</p>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-foreground/80">{item.system}</p>
                <Link href={item.link} className="mt-4 inline-flex items-center border-b border-accent pb-1 text-sm font-semibold text-accent transition-colors hover:text-foreground">
                  {item.linkLabel} <span className="ml-2" aria-hidden="true">↗</span>
                </Link>
              </div>
            </article>
          ))}
        </div>
        <div className="mt-8">
          <Link href="/services" className="inline-flex items-center text-sm font-semibold text-foreground transition-colors hover:text-accent">
            Explore how we deliver these systems <span className="ml-2" aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}

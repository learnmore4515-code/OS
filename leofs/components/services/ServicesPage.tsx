import Link from "next/link";

const systems = [
  {
    number: "01",
    title: "Document collection and verification",
    fit: "Teams that repeatedly request, receive and check client or supplier documents.",
    build: "A connected process that requests required files, tracks what has arrived, checks completeness, sends follow-ups and routes uncertain items for review.",
    parts: ["Request and intake", "Document classification", "Required-item checks", "Reminder and escalation logic"],
    href: "/workflows#document-collection",
  },
  {
    number: "02",
    title: "Request intake and routing",
    fit: "Teams receiving enquiries, applications or service requests through several channels.",
    build: "A workflow that captures incoming requests, organises the information, creates or updates the right record and assigns the next action.",
    parts: ["Email and form triggers", "Information extraction", "Classification and assignment", "Record updates and notifications"],
    href: "/workflows#request-routing",
  },
  {
    number: "03",
    title: "Follow-ups and approvals",
    fit: "Operations where a task stalls while people wait for a response or decision.",
    build: "A process that tracks due dates, sends scheduled reminders, escalates overdue tasks and records the decision or response.",
    parts: ["Due-date tracking", "Scheduled reminders", "Approval routing", "Escalation and action history"],
    href: "/workflows#approvals",
  },
  {
    number: "04",
    title: "Connected systems and data movement",
    fit: "Teams copying the same information between spreadsheets, inboxes and business software.",
    build: "Integrations that move agreed data between existing tools, check for mismatches and surface exceptions instead of silently duplicating work.",
    parts: ["API and application connections", "Data mapping and validation", "Duplicate and mismatch checks", "Status and exception reporting"],
    href: "/workflows#system-updates",
  },
];

export function ServicesPage() {
  return (
    <main className="bg-background">
      <section className="border-b border-border bg-primary py-24 pt-32 text-on-primary sm:py-28 sm:pt-36">
        <div className="container-custom">
          <div className="grid gap-12 lg:grid-cols-[1fr_0.82fr] lg:items-end">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent-soft">Services</p>
              <h1 className="mt-6 font-heading text-4xl font-semibold leading-[1.05] tracking-tight text-on-primary sm:text-5xl lg:text-[4rem]">
                We build the systems that stop routine work getting stuck.
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-on-primary/70">
                From collecting missing documents to routing requests, approvals and updates, Leo Pisha connects the steps your team is still coordinating manually.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href="https://calendly.com/leopishaagency/new-meeting" className="inline-flex items-center justify-center bg-accent px-6 py-4 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-soft">Discuss a workflow</Link>
                <Link href="/workflows" className="inline-flex items-center justify-center border border-white/25 px-6 py-4 text-sm font-semibold text-on-primary transition-colors hover:border-white/60 hover:bg-white/5">See example workflows <span className="ml-2" aria-hidden="true">↗</span></Link>
              </div>
            </div>
            <aside className="border-l border-white/20 pl-6 lg:pl-8">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent-soft">A typical system</p>
              <ol className="mt-5 space-y-4">
                {[
                  ["A request arrives", "Email, form, document or system event."],
                  ["The workflow takes over", "Checks information, runs rules and coordinates next steps."],
                  ["People handle exceptions", "Unclear or sensitive decisions stay with your team."],
                  ["Your tools are updated", "Records, status and actions remain visible."],
                ].map(([title, description], index) => (
                  <li key={title} className="grid grid-cols-[1.7rem_1fr] gap-3">
                    <span className="pt-0.5 text-xs font-semibold tabular-nums text-accent-soft">0{index + 1}</span>
                    <div><p className="text-sm font-semibold text-on-primary">{title}</p><p className="mt-1 text-sm leading-relaxed text-on-primary/55">{description}</p></div>
                  </li>
                ))}
              </ol>
              <p className="mt-5 text-xs text-on-primary/40">Illustrative operating pattern, not a client deployment.</p>
            </aside>
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-24" aria-labelledby="systems-heading">
        <div className="container-custom">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">What we implement</p>
            <h2 id="systems-heading" className="mt-5 font-heading text-3xl font-semibold leading-tight text-foreground sm:text-4xl">
              Four practical ways to remove manual coordination.
            </h2>
            <p className="mt-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
              Each engagement is designed around a specific process, the systems already in use and the decisions that must remain with your team.
            </p>
          </div>
          <div className="mt-12 border-t border-border">
            {systems.map((service) => (
              <article key={service.number} className="grid gap-5 border-b border-border py-9 lg:grid-cols-[3rem_0.8fr_1fr_1fr] lg:gap-8 lg:py-10">
                <p className="text-sm font-semibold tabular-nums text-accent">{service.number}</p>
                <div>
                  <h3 className="font-heading text-2xl font-semibold leading-snug text-foreground">{service.title}</h3>
                  <Link href={service.href} className="mt-4 inline-flex items-center border-b border-accent pb-1 text-sm font-semibold text-accent hover:text-foreground">View example flow <span className="ml-2" aria-hidden="true">↗</span></Link>
                </div>
                <div>
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">Useful when</p>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{service.fit}</p>
                </div>
                <div>
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">What we build</p>
                  <p className="mt-2 text-sm leading-relaxed text-foreground/80">{service.build}</p>
                  <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2 border-t border-border pt-4">
                    {service.parts.map((part) => <li key={part} className="text-xs text-muted-foreground">{part}</li>)}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-[#E8ECEE] py-16 sm:py-20">
        <div className="container-custom grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">What makes it a real automation system</p>
            <h2 className="mt-5 font-heading text-3xl font-semibold leading-tight text-foreground sm:text-4xl">It has to run when the work happens.</h2>
          </div>
          <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
            <div><h3 className="font-semibold text-foreground">Real triggers</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">Events such as a new request, message, upload or scheduled check start the process.</p></div>
            <div><h3 className="font-semibold text-foreground">Connected actions</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">The workflow moves information between the tools and people involved in completing the task.</p></div>
            <div><h3 className="font-semibold text-foreground">Failure handling</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">Retries, alerts and exception paths are designed around the risk and importance of each step.</p></div>
            <div><h3 className="font-semibold text-foreground">Operational visibility</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">Execution history and clear handover help your team understand what ran, what failed and what needs attention.</p></div>
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-24">
        <div className="container-custom flex flex-col gap-7 border-t border-border pt-10 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Start with the bottleneck</p>
            <h2 className="mt-5 font-heading text-3xl font-semibold leading-tight text-foreground sm:text-4xl">Bring us one process your team is tired of chasing.</h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">We will establish how it works today, which systems are involved and whether automation is the right way to improve it.</p>
          </div>
          <Link href="https://calendly.com/leopishaagency/new-meeting" className="inline-flex shrink-0 items-center justify-center bg-primary px-7 py-4 text-sm font-semibold text-on-primary transition-colors hover:bg-secondary">Discuss a workflow <span className="ml-3" aria-hidden="true">↗</span></Link>
        </div>
      </section>
    </main>
  );
}

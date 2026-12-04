import Link from "next/link";

const stages = [
  { number: "01", title: "Map the actual process", body: "We identify what starts the work, who touches it, which tools are involved and where it currently waits." },
  { number: "02", title: "Design the workflow", body: "We define the triggers, data checks, business rules, integrations, approvals and exception paths before building." },
  { number: "03", title: "Build and test", body: "We connect the systems, test realistic scenarios and verify what happens when information is missing or a step fails." },
  { number: "04", title: "Hand over and support", body: "Your team receives a working process, operating notes and visibility into execution. Ongoing support is scoped separately." },
];

export function Process() {
  return (
    <section id="how-i-work" className="border-y border-border bg-[#E8ECEE] py-20 sm:py-24" aria-labelledby="process-heading">
      <div className="container-custom">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">How an engagement works</p>
          <h2 id="process-heading" className="mt-5 font-heading text-3xl font-semibold leading-tight text-foreground sm:text-4xl">
            Understand it. Engineer it. Prove it works.
          </h2>
        </div>
        <div className="mt-12 grid gap-0 border-y border-border sm:grid-cols-2 lg:grid-cols-4">
          {stages.map((stage) => (
            <article key={stage.number} className="border-b border-border py-6 sm:px-5 sm:odd:border-r lg:border-b-0 lg:border-r lg:px-6 lg:first:pl-0 lg:last:border-r-0 lg:last:pr-0">
              <p className="text-xs font-semibold tabular-nums text-accent">{stage.number}</p>
              <h3 className="mt-4 font-heading text-xl font-semibold text-foreground">{stage.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{stage.body}</p>
            </article>
          ))}
        </div>
        <div className="mt-8">
          <Link href="https://calendly.com/leopishaagency/new-meeting" className="inline-flex items-center border-b border-accent pb-1 text-sm font-semibold text-foreground transition-colors hover:text-accent">
            Talk through one workflow <span className="ml-2" aria-hidden="true">↗</span>
          </Link>
        </div>
      </div>
    </section>
  );
}

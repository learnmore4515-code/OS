import Link from "next/link";
import { ArrowRight } from "lucide-react";
const steps = [
  { number: "01", title: "Understand the operation", description: "Map the process as it actually runs: people, systems, inputs, handoffs, exceptions and the cost of the current way of working.", deliverables: ["Workflow map", "Bottleneck analysis", "Success criteria"] },
  { number: "02", title: "Design the system", description: "Define the triggers, orchestration, integrations, data handling, human approvals and failure paths before choosing the implementation.", deliverables: ["System architecture", "Integration plan", "Risk and control design"] },
  { number: "03", title: "Build and validate", description: "Implement the workflow against real operating scenarios, test exceptions and confirm that the system behaves as expected.", deliverables: ["Working automation", "Test evidence", "Operational handover"] },
  { number: "04", title: "Operate and improve", description: "Make execution observable with logs, alerts and recovery procedures, then improve the system as the operation changes.", deliverables: ["Runbook", "Monitoring", "Improvement plan"] },
];
export function Process() {
  return <section id="how-i-work" className="section-padding bg-muted/30" aria-labelledby="process-heading">
    <div className="container-custom">
      <div className="max-w-3xl"><div className="section-kicker">How we work</div><h2 id="process-heading" className="mt-6 section-title">From operational problem to a system your team can rely on.</h2><p className="mt-6 max-w-2xl section-body">We begin with the workflow, not a preferred tool or an AI feature. The solution is designed around the business process and the conditions it has to handle.</p></div>
      <div className="mt-14 grid gap-5 lg:grid-cols-4">{steps.map((step) => <article key={step.number} className="premium-surface flex h-full flex-col p-6"><div className="flex items-center justify-between border-b border-border/70 pb-5"><span className="font-heading text-4xl text-foreground">{step.number}</span><span className="text-[0.65rem] font-semibold uppercase tracking-[0.15em] text-muted-foreground">Stage</span></div><h3 className="mt-6 font-heading text-2xl leading-tight text-foreground">{step.title}</h3><p className="mt-4 flex-1 text-sm leading-relaxed text-muted-foreground">{step.description}</p><ul className="mt-6 space-y-2 border-t border-border/70 pt-5">{step.deliverables.map((item) => <li key={item} className="text-xs text-foreground/70">• {item}</li>)}</ul></article>)}</div>
      <div className="mt-10 flex flex-col gap-3 rounded-[1.5rem] border border-border/75 bg-background/80 px-6 py-6 sm:flex-row sm:items-center sm:justify-between lg:px-8"><div><p className="text-sm font-medium text-foreground">The first conversation is about the workflow, not the tool.</p><p className="mt-2 text-sm leading-relaxed text-muted-foreground">That keeps the work practical and tied to the real operating problem.</p></div><Link href="https://calendly.com/leopishaagency/new-meeting" className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.14em] text-accent hover:text-accent/80">Start a conversation <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link></div>
    </div>
  </section>;
}

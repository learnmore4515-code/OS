import { Activity, GitBranch, ShieldCheck } from "lucide-react";
const principles = [
  { icon: GitBranch, title: "Automation before interface", body: "We design the triggers, orchestration, integrations and exception paths first. Any dashboard or control panel exists to support the operation, not become another system to maintain." },
  { icon: ShieldCheck, title: "People stay in control", body: "Sensitive decisions, uncertain documents and exceptional cases can be routed for review. Automation should make work more dependable, not hide important decisions." },
  { icon: Activity, title: "Built to run and be observed", body: "A production workflow needs persistence, error handling, retries where appropriate, execution history and a clear way to see what happened when something fails." },
];
export function Testimonials() {
  return <section className="section-padding bg-background" aria-labelledby="expertise-heading">
    <div className="container-custom">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-start">
        <div><div className="section-kicker">Engineering principles</div><h2 id="expertise-heading" className="mt-6 section-title max-w-xl">A useful automation system has to work after the demo.</h2><p className="mt-6 max-w-xl section-body">We focus on the operational machinery behind the interface: what starts a workflow, how it makes progress, where people intervene and how the business can see whether it ran correctly.</p><div className="mt-10 premium-surface p-7 lg:p-8"><p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">The standard</p><p className="mt-4 font-heading text-3xl leading-tight text-foreground lg:text-[2.35rem]">If it cannot be operated, monitored and maintained, it is not finished.</p></div></div>
        <div className="grid gap-4">{principles.map((item) => { const Icon = item.icon; return <article key={item.title} className="premium-surface p-7 lg:p-8"><Icon className="h-5 w-5 text-accent" aria-hidden="true" /><h3 className="mt-5 font-heading text-3xl leading-tight text-foreground">{item.title}</h3><p className="mt-4 text-base leading-relaxed text-muted-foreground">{item.body}</p></article>; })}</div>
      </div>
    </div>
  </section>;
}

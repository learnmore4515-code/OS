import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
const capabilities = [
  { number: "01", title: "Workflow orchestration", body: "Connect triggers, business rules, approvals and connected applications so work moves through a defined process instead of depending on manual coordination.", examples: "Intake · routing · approvals · follow-up" },
  { number: "02", title: "Intelligent document operations", body: "Capture information from incoming documents, validate it against requirements and route incomplete or uncertain cases for human review.", examples: "Extraction · validation · exception handling" },
  { number: "03", title: "Systems integration", body: "Reduce duplicate entry and fragmented records by connecting the tools a team already uses, with appropriate controls and execution visibility.", examples: "APIs · data sync · notifications · reporting" },
];
export function FeaturedCaseStudies() {
  return <section id="what-i-fix" className="section-padding bg-background" aria-labelledby="what-i-fix-heading">
    <div className="container-custom">
      <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between"><div className="max-w-3xl"><div className="section-kicker">What we engineer</div><h2 id="what-i-fix-heading" className="mt-6 section-title">Practical automation, built around the way your operation actually runs.</h2><p className="mt-6 max-w-2xl section-body">The interface is not the product. The value is in the orchestration behind it: reliable triggers, integrations, decisions, execution, exception handling and visibility.</p></div><Link href="/services" className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.14em] text-accent hover:text-accent/80">Explore capabilities <ArrowUpRight className="h-4 w-4" aria-hidden="true" /></Link></div>
      <div className="mt-14 grid gap-5 lg:grid-cols-3">{capabilities.map((item) => <article key={item.number} className="premium-surface flex h-full flex-col p-7 lg:p-8"><div className="flex items-center justify-between border-b border-border/70 pb-5"><span className="font-heading text-4xl text-foreground">{item.number}</span><span className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Capability</span></div><h3 className="mt-6 font-heading text-3xl leading-tight text-foreground">{item.title}</h3><p className="mt-4 flex-1 text-base leading-relaxed text-muted-foreground">{item.body}</p><p className="mt-7 border-t border-border/70 pt-5 text-xs font-semibold uppercase tracking-[0.12em] text-accent">{item.examples}</p></article>)}</div>
    </div>
  </section>;
}

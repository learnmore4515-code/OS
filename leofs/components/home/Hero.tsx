import Link from "next/link";
import { ArrowRight, Check, Workflow, FileText, GitBranch, Activity } from "lucide-react";
import { Button } from "@/components/ui/Button";

const stages = [
  { label: "Trigger", detail: "A request, document or event arrives", icon: FileText },
  { label: "Orchestrate", detail: "Rules, AI and workflow logic coordinate the next step", icon: Workflow },
  { label: "Execute", detail: "Connected systems act, with exceptions routed to people", icon: GitBranch },
];

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-primary pt-32 pb-24 text-on-primary sm:pt-36 lg:pt-40 lg:pb-32" aria-labelledby="hero-heading">
      <div className="absolute inset-0 opacity-40 premium-grid" aria-hidden="true" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_20%,_rgb(216_192_138_/_0.16),_transparent_42%)]" aria-hidden="true" />
      <div className="absolute left-0 top-0 h-px w-full bg-gradient-to-r from-transparent via-accent/50 to-transparent" aria-hidden="true" />
      <div className="container-custom relative">
        <div className="grid gap-14 lg:grid-cols-[minmax(0,1.08fr)_minmax(340px,0.92fr)] lg:items-center">
          <div className="max-w-3xl">
            <p className="section-kicker border-white/10 bg-white/5 text-on-primary/70">Automation consultancy · Systems engineering</p>
            <h1 id="hero-heading" className="mt-8 max-w-3xl font-heading text-4xl leading-[1.02] tracking-tight text-on-primary sm:text-5xl lg:text-[4.4rem] xl:text-[5rem]">We engineer systems that make business operations work better.</h1>
            <p className="mt-8 max-w-2xl text-lg leading-relaxed text-on-primary/72 sm:text-xl">We design and implement automation systems that connect business tools, coordinate workflows and move repetitive operational work forward, with people in control of the decisions that matter.</p>
            <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center">
              <Link href="https://calendly.com/leopishaagency/new-meeting"><Button size="xl" className="min-w-[220px]">Discuss an operation</Button></Link>
              <Link href="#how-i-work" className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-on-primary/68 transition-colors hover:text-on-primary">How we work <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
            </div>
            <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm text-on-primary/62">{["Workflow orchestration", "Document processing", "Systems integration"].map((item) => <span key={item} className="inline-flex items-center gap-2"><Check className="h-4 w-4 text-accent-soft" aria-hidden="true" />{item}</span>)}</div>
          </div>
          <aside className="relative rounded-[1.5rem] border border-white/12 bg-white/[0.045] p-6 shadow-2xl shadow-black/20 sm:p-8" aria-label="Illustrative automation architecture">
            <div className="flex items-center justify-between border-b border-white/10 pb-5"><div><p className="text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-accent-soft">System architecture</p><p className="mt-1 text-sm text-on-primary/55">An example of how work can move</p></div><span className="rounded-full border border-white/10 px-3 py-1 text-[0.65rem] uppercase tracking-[0.14em] text-on-primary/55">Illustrative</span></div>
            <div className="mt-7 space-y-3">{stages.map((stage, index) => { const Icon = stage.icon; return <div key={stage.label}><div className="flex items-center gap-4 rounded-xl border border-white/10 bg-black/10 p-4"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent/15 text-accent-soft"><Icon className="h-5 w-5" aria-hidden="true" /></span><div className="min-w-0"><p className="font-medium text-on-primary">{stage.label}</p><p className="mt-1 text-sm leading-relaxed text-on-primary/55">{stage.detail}</p></div></div>{index < stages.length - 1 && <div className="ml-9 h-4 border-l border-dashed border-accent/55" aria-hidden="true" />}</div>; })}</div>
            <div className="mt-5 grid grid-cols-2 gap-3"><div className="rounded-xl border border-white/10 bg-white/[0.035] p-4"><Activity className="h-4 w-4 text-accent-soft" aria-hidden="true" /><p className="mt-3 text-xs font-medium text-on-primary">Execution visibility</p><p className="mt-1 text-xs leading-relaxed text-on-primary/48">Logs, status and exception handling</p></div><div className="rounded-xl border border-white/10 bg-white/[0.035] p-4"><Check className="h-4 w-4 text-accent-soft" aria-hidden="true" /><p className="mt-3 text-xs font-medium text-on-primary">Human oversight</p><p className="mt-1 text-xs leading-relaxed text-on-primary/48">Review where judgement is needed</p></div></div>
            <p className="mt-5 text-xs leading-relaxed text-on-primary/40">Conceptual illustration, not a representation of a deployed client system.</p>
          </aside>
        </div>
      </div>
    </section>
  );
}

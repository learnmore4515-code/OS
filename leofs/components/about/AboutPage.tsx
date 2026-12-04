import Link from "next/link";
import { Button } from "@/components/ui/Button";
const principles = [
  { title: "Start with the work", body: "We begin by understanding the process, its people, systems, inputs and exceptions. Technology is selected only after the operating problem is clear." },
  { title: "Engineer the whole workflow", body: "A useful system connects triggers, orchestration, integrations, data handling and human review. A chatbot or dashboard alone is not an operational automation system." },
  { title: "Make it operable", body: "The system should be understandable after handover, with appropriate execution visibility, error handling and a clear path for ongoing improvement." },
];
export function AboutPage() {
  return <section className="min-h-screen bg-background pt-28 pb-24" aria-labelledby="about-heading">
    <div className="container-custom">
      <div className="max-w-4xl"><div className="section-kicker">About Leo Pisha</div><h1 id="about-heading" className="mt-8 max-w-4xl font-heading text-4xl leading-tight text-foreground sm:text-5xl lg:text-6xl">We build automation around real business operations, not technology for its own sake.</h1><p className="mt-8 max-w-3xl text-lg leading-relaxed text-muted-foreground sm:text-xl">Leo Pisha is an automation consultancy focused on the systems behind everyday business work: collecting information, moving requests, coordinating decisions, connecting applications and keeping processes visible.</p></div>
      <div className="mt-16 grid gap-6 lg:grid-cols-3">{principles.map((item) => <article key={item.title} className="premium-surface p-7 lg:p-8"><h2 className="font-heading text-3xl leading-tight text-foreground">{item.title}</h2><p className="mt-4 text-base leading-relaxed text-muted-foreground">{item.body}</p></article>)}</div>
      <div className="mt-16 grid gap-8 rounded-[1.5rem] border border-border/75 bg-muted/25 p-7 lg:grid-cols-[0.7fr_1.3fr] lg:p-10"><div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Areas of application</p><h2 className="mt-4 font-heading text-3xl leading-tight text-foreground">One engineering approach. Different operating environments.</h2></div><div><p className="text-base leading-relaxed text-muted-foreground">Automation needs differ across industries, but the underlying work is often familiar: documents need to be collected and checked, requests need to be routed, approvals need to be tracked and information needs to move between systems. Insurance is one area where we have studied these operational problems closely; the consultancy is not limited to that sector.</p><p className="mt-5 text-sm leading-relaxed text-muted-foreground">Every engagement is scoped against the actual process, available systems, data sensitivity and the level of human oversight required.</p></div></div>
      <div className="mt-16"><Link href="https://calendly.com/leopishaagency/new-meeting"><Button size="xl">Discuss an operation</Button></Link></div>
    </div>
  </section>;
}

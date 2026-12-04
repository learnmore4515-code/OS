const bottlenecks = [
  { title: "Information arrives in pieces", body: "Documents, forms and messages land across inboxes and tools. People spend time collecting, checking and re-entering information before work can begin." },
  { title: "Work waits between handoffs", body: "Approvals, reviews and follow-ups depend on someone remembering the next step. Queues grow and ownership becomes difficult to see." },
  { title: "Systems do not talk", body: "Teams move data between disconnected applications, reconcile records manually and rebuild the same context in several places." },
];
const fitSignals = ["Repeated manual coordination", "High-volume document handling", "Approval and follow-up bottlenecks", "Disconnected business systems"];
export function AuthorityBar() {
  return <section className="border-y border-border/70 bg-card/55 py-20" aria-labelledby="authority-heading">
    <div className="container-custom">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:items-start">
        <div><div className="section-kicker">The operational problem</div><h2 id="authority-heading" className="mt-6 section-title max-w-xl">The cost is rarely one task. It is the manual work connecting every task.</h2><p className="mt-6 section-body max-w-xl">When information, decisions and updates move through people instead of a dependable process, routine work becomes slow, difficult to track and expensive to repeat.</p></div>
        <div className="grid gap-4 sm:grid-cols-3">{bottlenecks.map((item) => <article key={item.title} className="premium-surface p-6"><p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Common friction</p><h3 className="mt-4 font-heading text-2xl text-foreground">{item.title}</h3><p className="mt-4 text-sm leading-relaxed text-muted-foreground">{item.body}</p></article>)}</div>
      </div>
      <div className="mt-10 premium-surface flex flex-col gap-6 p-6 lg:px-8"><div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">Where automation may help</p><p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">We start with the operating process, then decide whether orchestration, integration, document intelligence or a simpler process change is the right intervention.</p></div><div className="flex flex-wrap gap-2.5">{fitSignals.map((signal) => <span key={signal} className="rounded-full border border-border/80 bg-background/70 px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] text-foreground/72">{signal}</span>)}</div></div>
    </div>
  </section>;
}

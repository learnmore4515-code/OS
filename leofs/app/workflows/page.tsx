import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Workflow Examples | Leo Pisha",
  description: "Explore illustrative automation workflows for document collection, request routing, approvals and cross-system updates.",
  alternates: { canonical: "https://www.leopisha.co.ke/workflows" },
  openGraph: {
    title: "Workflow Examples | Leo Pisha",
    description: "See how automated workflows can collect information, coordinate follow-ups, route approvals and update business systems.",
    type: "website",
    url: "https://www.leopisha.co.ke/workflows",
  },
};

const examples = [
  {
    id: "document-collection",
    number: "01",
    title: "Document collection and checking",
    intro: "A new client or case needs several documents before the team can proceed.",
    trigger: "A new case is created in the business system or a request is submitted.",
    steps: [
      ["Create the checklist", "The workflow identifies which documents are required for this type of case."],
      ["Request what is missing", "The client receives a clear request through the agreed channel."],
      ["Track each response", "Incoming files are attached to the case and matched to the outstanding checklist."],
      ["Check and route", "Complete items move forward. Missing or unclear documents are sent for review."],
    ],
    exception: "When a required item is still missing, the system schedules the next agreed reminder. When a file is unreadable or does not match the requirement, it is flagged for a person rather than silently accepted.",
    human: "Your team sees the outstanding items, the reminder history and any document that needs a decision.",
  },
  {
    id: "request-routing",
    number: "02",
    title: "Request intake and routing",
    intro: "Requests arrive through email, a website form or a shared inbox and need to reach the right person.",
    trigger: "A new request arrives through one of the connected channels.",
    steps: [
      ["Capture the request", "The workflow records the message and its attachments."],
      ["Organise the information", "Relevant details are extracted and checked for required fields."],
      ["Assign the next action", "Rules route the request to the right team, queue or owner."],
      ["Update the record", "The connected system receives the status and relevant information."],
    ],
    exception: "When the request is incomplete, ambiguous or outside the agreed routing rules, it is placed in a review queue with the original context attached.",
    human: "Your team sees who owns the request, what information was captured and why an item needs review.",
  },
  {
    id: "approvals",
    number: "03",
    title: "Follow-ups and approvals",
    intro: "A task depends on a response or approval, and work stalls when nobody follows up.",
    trigger: "A task is created, assigned or reaches an agreed due date.",
    steps: [
      ["Set the next action", "The workflow records the owner, due date and approval required."],
      ["Notify the right person", "The approver receives the request and the information needed to act."],
      ["Follow up on time", "If no decision is recorded, the agreed reminder sequence runs."],
      ["Escalate and record", "Overdue items can be escalated and the decision is saved to the record."],
    ],
    exception: "If an approver declines, requests changes or does not respond within the agreed period, the workflow follows the configured escalation path. It does not invent or approve a decision.",
    human: "Your team retains authority over the approval. The automation coordinates the request, reminders and record keeping.",
  },
  {
    id: "system-updates",
    number: "04",
    title: "Updates across connected systems",
    intro: "The same customer, supplier or transaction details are copied between several applications.",
    trigger: "A record is created or updated in one of the connected systems.",
    steps: [
      ["Read the change", "The workflow receives the event or checks for the agreed update."],
      ["Validate the data", "Required fields and matching rules are checked before a change is sent."],
      ["Update connected tools", "The approved fields are passed to the relevant systems."],
      ["Report exceptions", "Conflicts, missing values or failed updates are surfaced for attention."],
    ],
    exception: "When records do not match or a connected service is unavailable, the workflow records the issue and follows its retry or human-review procedure.",
    human: "Your team can see which records were updated, which were not and what needs reconciliation.",
  },
];

export default function WorkflowsPage() {
  return (
    <main className="bg-background">
      <section className="bg-primary pb-16 pt-32 text-on-primary sm:pb-20 sm:pt-36">
        <div className="container-custom">
          <div className="max-w-4xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent-soft">Workflow examples</p>
            <h1 className="mt-6 font-heading text-4xl font-semibold leading-[1.05] tracking-tight text-on-primary sm:text-5xl lg:text-6xl">
              See what the automation actually does, step by step.
            </h1>
            <p className="mt-6 max-w-3xl text-lg leading-relaxed text-on-primary/70">
              These examples show how a workflow can move from a real business trigger to a completed action, with people handling exceptions and decisions.
            </p>
            <p className="mt-5 max-w-3xl border-l-2 border-accent pl-4 text-sm leading-relaxed text-on-primary/55">
              These are illustrative process designs, not claims of deployed client systems or measured results. Your workflow is designed around your actual tools, rules and approvals.
            </p>
          </div>
          <nav className="mt-10 flex flex-wrap gap-x-6 gap-y-3 border-t border-white/15 pt-6" aria-label="Workflow examples">
            {examples.map((example) => <a key={example.id} href={`#${example.id}`} className="text-sm font-semibold text-on-primary/75 transition-colors hover:text-accent-soft">{example.number}. {example.title}</a>)}
          </nav>
        </div>
      </section>

      <section className="container-custom py-10 sm:py-14">
        {examples.map((example) => (
          <article id={example.id} key={example.id} className="scroll-mt-28 border-b border-border py-12 first:pt-4 sm:py-16">
            <div className="grid gap-8 lg:grid-cols-[0.72fr_1.28fr] lg:gap-16">
              <header>
                <p className="text-xs font-semibold tabular-nums uppercase tracking-[0.16em] text-accent">{example.number} / Example flow</p>
                <h2 className="mt-4 font-heading text-3xl font-semibold leading-tight text-foreground sm:text-4xl">{example.title}</h2>
                <p className="mt-4 text-base leading-relaxed text-muted-foreground">{example.intro}</p>
                <div className="mt-7 border-l-2 border-accent pl-4">
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">What starts it</p>
                  <p className="mt-2 text-sm leading-relaxed text-foreground">{example.trigger}</p>
                </div>
              </header>
              <div>
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground">How the workflow runs</p>
                <ol className="mt-4 border-t border-border">
                  {example.steps.map(([title, description], index) => (
                    <li key={title} className="grid gap-3 border-b border-border py-5 sm:grid-cols-[2.5rem_0.8fr_1.2fr] sm:gap-5">
                      <span className="text-sm font-semibold tabular-nums text-accent">0{index + 1}</span>
                      <h3 className="font-semibold text-foreground">{title}</h3>
                      <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
                    </li>
                  ))}
                </ol>
                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                  <div className="bg-[#E8ECEE] p-5">
                    <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-foreground">When something needs attention</p>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{example.exception}</p>
                  </div>
                  <div className="border border-border p-5">
                    <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-foreground">What your team sees</p>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{example.human}</p>
                  </div>
                </div>
                <details className="mt-5 border-b border-border pb-5">
                  <summary className="cursor-pointer text-sm font-semibold text-accent transition-colors hover:text-foreground">Show the failure and recovery path</summary>
                  <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground">{example.exception} The exact retry limits, notifications and escalation rules are set during solution design and testing.</p>
                </details>
              </div>
            </div>
          </article>
        ))}
      </section>

      <section className="bg-[#E8ECEE] py-16 sm:py-20">
        <div className="container-custom flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Your process will be different</p>
            <h2 className="mt-5 font-heading text-3xl font-semibold leading-tight text-foreground sm:text-4xl">Let's map the workflow your team is actually dealing with.</h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">We will identify what can be triggered, what can be checked automatically and where a person needs to stay in control.</p>
          </div>
          <Link href="https://calendly.com/leopishaagency/new-meeting" className="inline-flex shrink-0 items-center justify-center bg-primary px-7 py-4 text-sm font-semibold text-on-primary transition-colors hover:bg-secondary">Discuss your workflow <span className="ml-3" aria-hidden="true">↗</span></Link>
        </div>
      </section>
    </main>
  );
}

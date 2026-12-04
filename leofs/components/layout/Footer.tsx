import Link from "next/link";
const footerLinks = {
  Company: [{ name: "About", href: "/about", external: false }, { name: "Services", href: "/services", external: false }, { name: "Case studies", href: "/case-studies", external: false }],
  Resources: [{ name: "Resources", href: "/resources", external: false }, { name: "Workflow automation guide", href: "/resources/workflow-automation-small-business", external: false }],
  Connect: [{ name: "Book a conversation", href: "https://calendly.com/leopishaagency/new-meeting", external: true }],
};
export function Footer() {
  return <footer className="border-t border-border-soft bg-muted/20" role="contentinfo">
    <div className="container-custom py-16 lg:py-20">
      <div className="grid grid-cols-2 gap-10 md:grid-cols-4 lg:gap-14">
        <div className="col-span-2 max-w-sm"><Link href="/" className="mb-6 inline-flex items-center gap-2.5" aria-label="Leo Pisha Home"><span className="font-heading text-3xl font-bold tracking-tight text-foreground">Leo Pisha</span><span className="h-2.5 w-2.5 rounded-full bg-accent/70" aria-hidden="true" /></Link><p className="max-w-sm text-base leading-relaxed text-muted-foreground">An automation consultancy designing and implementing systems that connect tools, coordinate workflows and improve how operational work gets done.</p><p className="mt-6 text-xs uppercase tracking-[0.16em] text-muted-foreground/65">Workflow engineering · Systems integration · Intelligent operations</p></div>
        {Object.entries(footerLinks).map(([heading, links]) => <nav key={heading} aria-label={heading}><h3 className="mb-5 font-heading text-xl font-semibold text-foreground">{heading}</h3><ul className="space-y-3.5">{links.map((link) => <li key={link.name}>{link.external ? <a href={link.href} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">{link.name}</a> : <Link href={link.href} className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">{link.name}</Link>}</li>)}</ul></nav>)}
      </div>
      <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-border-soft pt-8 text-sm text-muted-foreground/70 md:flex-row md:items-center"><p>© {new Date().getFullYear()} Leo Pisha. All rights reserved.</p><Link href="/case-studies" className="font-medium transition-colors hover:text-foreground">Work and demonstrations</Link></div>
    </div>
  </footer>;
}

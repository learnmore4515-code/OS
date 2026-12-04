import Link from "next/link";
const footerLinks = {
  Company: [{ name: "About", href: "/about" }, { name: "Services", href: "/services" }],
  Explore: [{ name: "Workflow examples", href: "/workflows" }, { name: "Resources", href: "/resources" }],
  Connect: [{ name: "Discuss a workflow", href: "https://calendly.com/leopishaagency/new-meeting", external: true }],
};
export function Footer() {
  return <footer className="border-t border-border bg-background" role="contentinfo">
    <div className="container-custom py-14 lg:py-16">
      <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div className="max-w-sm"><Link href="/" aria-label="Leo Pisha Home" className="inline-flex"><span className="font-heading text-3xl font-bold tracking-tight text-foreground">Leo Pisha</span></Link><p className="mt-5 text-sm leading-relaxed text-muted-foreground">Leo Pisha engineers intelligent automation systems for business operations — business process automation, AI-powered systems and systems integration.</p></div>
        {Object.entries(footerLinks).map(([heading, links]) => <nav key={heading} aria-label={heading}><h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-foreground">{heading}</h3><ul className="mt-5 space-y-3">{links.map((link) => <li key={link.name}>{("external" in link && link.external) ? <a href={link.href} target="_blank" rel="noopener noreferrer" className="text-sm text-muted-foreground transition-colors hover:text-foreground">{link.name}</a> : <Link href={link.href} className="text-sm text-muted-foreground transition-colors hover:text-foreground">{link.name}</Link>}</li>)}</ul></nav>)}
      </div>
      <div className="mt-12 flex flex-col gap-3 border-t border-border pt-6 text-xs text-muted-foreground/70 sm:flex-row sm:items-center sm:justify-between"><p>© {new Date().getFullYear()} Leo Pisha. All rights reserved.</p><p>Designed around real operating processes.</p></div>
    </div>
  </footer>;
}

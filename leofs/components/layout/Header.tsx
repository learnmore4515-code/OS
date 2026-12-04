"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { gsap } from "gsap";
const navigation = [
  { name: "What we build", href: "/#what-we-build" },
  { name: "How it works", href: "/#how-i-work" },
  { name: "Workflow examples", href: "/workflows" },
  { name: "Services", href: "/services" },
  { name: "About", href: "/about" },
];
export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 16);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);
  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    gsap.fromTo(header, { y: -18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: "expo.out" });
  }, []);
  return <header ref={headerRef} className={cn("fixed inset-x-0 top-0 z-[200] border-b border-border/70 bg-background/95 backdrop-blur-md transition-all duration-300", scrolled ? "shadow-sm" : "shadow-none")} role="banner">
    <nav className="container-custom" aria-label="Main navigation">
      <div className="flex h-[4.75rem] items-center justify-between">
        <Link href="/" className="flex items-center gap-3" aria-label="Leo Pisha Home">
          <span className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Leo Pisha</span>
          <span className="hidden h-5 w-px bg-border sm:block" aria-hidden="true" />
          <span className="hidden text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground sm:block">Workflow automation</span>
        </Link>
        <div className="hidden items-center gap-6 xl:flex">
          {navigation.map((item) => <Link key={item.name} href={item.href} className="text-[0.82rem] font-medium text-muted-foreground transition-colors hover:text-foreground">{item.name}</Link>)}
        </div>
        <Link href="https://calendly.com/leopishaagency/new-meeting" className="hidden border border-primary bg-primary px-5 py-3 text-xs font-semibold text-on-primary transition-colors hover:bg-secondary md:inline-flex">Discuss a workflow</Link>
        <button className="rounded-sm border border-border p-2.5 text-foreground transition-colors hover:bg-muted xl:hidden" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-expanded={mobileMenuOpen} aria-controls="mobile-menu" aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}>
          {mobileMenuOpen ? <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M6 18L18 6M6 6l12 12" /></svg> : <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M4 7h16M4 12h16M4 17h16" /></svg>}
        </button>
      </div>
      <div id="mobile-menu" className={cn("overflow-hidden transition-all duration-300 xl:hidden", mobileMenuOpen ? "max-h-[28rem] opacity-100 pb-5" : "max-h-0 opacity-0")} role="navigation" aria-label="Mobile navigation">
        <div className="flex flex-col border-t border-border pt-3">
          {navigation.map((item) => <Link key={item.name} href={item.href} className="border-b border-border/70 py-3 text-sm font-medium text-foreground" onClick={() => setMobileMenuOpen(false)}>{item.name}</Link>)}
          <Link href="https://calendly.com/leopishaagency/new-meeting" className="mt-4 inline-flex items-center justify-center bg-primary px-5 py-3.5 text-sm font-semibold text-on-primary" onClick={() => setMobileMenuOpen(false)}>Discuss a workflow</Link>
        </div>
      </div>
    </nav>
  </header>;
}

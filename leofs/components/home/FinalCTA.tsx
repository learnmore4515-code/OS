import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
export function FinalCTA() {
  return <section className="relative overflow-hidden bg-primary py-24 text-on-primary lg:py-32" aria-labelledby="final-cta-heading">
    <div className="absolute inset-0 opacity-40 premium-grid" aria-hidden="true" /><div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_0%,_rgb(216_192_138_/_0.16),_transparent_45%)]" aria-hidden="true" />
    <div className="container-custom relative"><div className="mx-auto max-w-4xl rounded-[2rem] border border-white/10 bg-white/5 px-8 py-10 lg:px-12 lg:py-14">
      <div className="section-kicker border-white/10 bg-white/5 text-on-primary/70">Start with the operation</div>
      <h2 id="final-cta-heading" className="mt-8 max-w-3xl font-heading text-3xl leading-tight text-on-primary sm:text-4xl lg:text-5xl">There is probably a better way for this work to move.</h2>
      <p className="mt-6 max-w-2xl text-lg leading-relaxed text-on-primary/72 sm:text-xl">Tell us where work gets stuck, what your team is doing manually and which systems are involved. We will help determine whether automation is the right intervention and what a sensible next step looks like.</p>
      <div className="mt-10"><Link href="https://calendly.com/leopishaagency/new-meeting"><Button size="xl">Discuss your workflow <ArrowUpRight className="ml-2 h-4 w-4" aria-hidden="true" /></Button></Link></div>
      <p className="mt-8 text-sm text-on-primary/48">No generic AI pitch. Start with the process and the business outcome.</p>
    </div></div>
  </section>;
}

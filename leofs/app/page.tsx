import type { Metadata } from "next";
import { AuthorityBar } from "@/components/home/AuthorityBar";
import { FinalCTA } from "@/components/home/FinalCTA";
import { Hero } from "@/components/home/Hero";
import { Process } from "@/components/home/Process";
import { Testimonials } from "@/components/home/Testimonials";
import { Solutions } from "@/components/home/Solutions";

export const metadata: Metadata = {
  title: "Business Workflow Automation Consultancy",
  description: "Leo Pisha builds automation systems that collect documents, trigger follow-ups, route approvals and connect existing business tools.",
  alternates: { canonical: "https://www.leopisha.co.ke/" },
  openGraph: {
    title: "Leo Pisha | Business Workflow Automation",
    description: "Automation systems for document collection, follow-ups, approvals and connected business tools.",
    type: "website",
    url: "https://www.leopisha.co.ke/",
  },
};

export default function HomePage() {
  return <><Hero /><AuthorityBar /><Solutions /><Process /><Testimonials /><FinalCTA /></>;
}

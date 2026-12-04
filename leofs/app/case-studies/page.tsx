import { Metadata } from "next";
import { CaseStudiesIndex } from "@/components/case-studies/CaseStudiesIndex";

export const metadata: Metadata = {
  title: "Automation Work and Demonstrations | Leo Pisha",
  description:
    "Client case studies are not public yet. This page explains how implementation work and technical demonstrations will be documented without presenting demonstrations as client results.",
  keywords: [
    "automation implementation examples Kenya",
    "workflow automation demonstrations",
    "business process automation examples",
  ],
  openGraph: {
    title: "Automation Work and Demonstrations | Leo Pisha",
    description:
      "Client case studies and technical demonstrations from Leo Pisha.",
    type: "website",
    url: "https://www.leopisha.co.ke/case-studies",
  },
  alternates: {
    canonical: "https://www.leopisha.co.ke/case-studies",
  },
};

export default function CaseStudiesPage() {
  return <CaseStudiesIndex />;
}
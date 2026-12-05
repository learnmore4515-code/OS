import type { Metadata } from "next";
import { ServicesPage } from "@/components/services/ServicesPage";
export const metadata: Metadata = {
  title: "Business Automation and Workflow Engineering Services",
  description: "Explore Leo Pisha's automation capabilities: workflow orchestration, intelligent document processing, systems integration and AI-enabled operational systems.",
  alternates: { canonical: "https://www.leopisha.co.ke/services" },
  openGraph: {
    title: "Automation Engineering Services | Leo Pisha",
    description: "Workflow automation, document operations and systems integration designed around business processes.",
    type: "website",
    url: "https://www.leopisha.co.ke/services",
  },
};
export default function ServicesRoute() { return <ServicesPage />; }

import { Metadata } from "next";
import { EAD_FAQS } from "./faqs";

const URL = "https://duevisa.com/ead-renewal-calculator";

export const metadata: Metadata = {
  title: "When to File EAD Renewal: Gap-Risk Calculator (2026)",
  description:
    "Find the earliest date to file your EAD renewal and whether USCIS processing times will leave a gap in work authorization. Covers (c)(9), H-4 EAD and STEM OPT, with current processing times.",
  keywords: [
    "when to file ead renewal",
    "ead renewal calculator",
    "ead renewal gap in employment",
    "ead renewal 180 days",
    "h4 ead renewal processing time",
    "c9 ead renewal",
  ],
  alternates: { canonical: URL },
  openGraph: {
    title: "When Should I File My EAD Renewal? Gap-Risk Calculator",
    description:
      "Earliest filing date, projected approval, and gap risk for your EAD category — now that most automatic extensions are gone.",
    url: URL,
    type: "website",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      name: "EAD Renewal Gap-Risk Calculator",
      url: URL,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Any",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    },
    {
      "@type": "FAQPage",
      mainEntity: EAD_FAQS.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ],
};

export default function EadRenewalCalculatorLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {children}
    </>
  );
}

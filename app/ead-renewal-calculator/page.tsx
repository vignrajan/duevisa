"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Calculator, AlertTriangle, CheckCircle2, Info } from "lucide-react";
import {
  EAD_CATEGORIES,
  PROCESSING_AS_OF,
  computeGap,
  type EadCategoryId,
} from "@/lib/ead-gap";
import { EAD_FAQS } from "./faqs";

function formatDate(date: Date) {
  return date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

function toInputValue(d: Date) {
  return d.toISOString().slice(0, 10);
}

function parseInput(v: string) {
  return v ? new Date(v + "T12:00:00") : null;
}

const inputStyle = {
  background: "var(--bg-page)",
  border: "1px solid var(--border-default)",
  color: "var(--text-primary)",
};

export default function EadCalculatorPage() {
  const [categoryId, setCategoryId] = useState<EadCategoryId>("c9");
  const [expiryInput, setExpiryInput] = useState("");
  const [filingInput, setFilingInput] = useState("");
  const [monthsInput, setMonthsInput] = useState<string>(String(EAD_CATEGORIES[0].defaultMonths));

  const category = EAD_CATEGORIES.find((c) => c.id === categoryId)!;
  const expiry = parseInput(expiryInput);
  const months = Math.max(0, parseFloat(monthsInput) || 0);

  const result = useMemo(() => {
    if (!expiry) return null;
    const today = new Date();
    today.setHours(12, 0, 0, 0);
    return computeGap(category, expiry, months, parseInput(filingInput), today);
  }, [category, expiry?.getTime(), months, filingInput]); // eslint-disable-line react-hooks/exhaustive-deps

  function onCategoryChange(id: EadCategoryId) {
    setCategoryId(id);
    const c = EAD_CATEGORIES.find((x) => x.id === id)!;
    setMonthsInput(String(c.defaultMonths));
  }

  const status = !result
    ? null
    : result.gapDays > 0
    ? "gap"
    : result.marginDays < 30
    ? "tight"
    : "ok";

  return (
    <div className="min-h-screen" style={{ background: "var(--bg-page)" }}>
      <Navbar />

      <main className="pt-28 pb-24">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Hero */}
          <div className="mb-10 text-center">
            <div className="w-14 h-14 rounded-2xl mx-auto mb-6 flex items-center justify-center" style={{ background: "var(--color-forest)" }}>
              <Calculator size={24} style={{ color: "var(--color-lime)" }} />
            </div>
            <span className="badge badge-good mb-4 inline-flex">Free tool · Updated {PROCESSING_AS_OF}</span>
            <h1 className="h-section mb-4" style={{ color: "var(--text-primary)" }}>
              When Should I File My EAD Renewal?
            </h1>
            <p className="text-base leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              Enter your category and EAD expiry date. We&apos;ll show the earliest day USCIS accepts your renewal, when approval is likely to land, and whether you&apos;re at risk of a gap in work authorization.
            </p>
          </div>

          {/* Quick answer */}
          <div className="p-6 rounded-2xl mb-8" style={{ background: "var(--bg-page-alt)", border: "1px solid var(--border-default)" }}>
            <h2 className="font-bold text-base mb-2" style={{ color: "var(--text-primary)" }}>Short answer</h2>
            <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              <strong style={{ color: "var(--text-primary)" }}>File on the first day you&apos;re allowed: 180 days before your EAD expires</strong> (90 days for STEM OPT). There is no benefit to waiting. For renewals filed on or after October 30, 2025, most categories get <strong style={{ color: "var(--text-primary)" }}>no automatic extension</strong>, so your new card must be approved before the old one expires. In some categories, processing now takes longer than 180 days — meaning a gap is possible even if you file on day one. The calculator shows whether that applies to you.
            </p>
          </div>

          {/* Calculator */}
          <div className="p-8 rounded-2xl mb-8" style={{ background: "var(--bg-card)", border: "1px solid var(--border-default)" }}>
            <div className="space-y-5">
              <div>
                <label htmlFor="cat" className="block text-sm font-semibold mb-2" style={{ color: "var(--text-primary)" }}>
                  EAD category
                </label>
                <select
                  id="cat"
                  value={categoryId}
                  onChange={(e) => onCategoryChange(e.target.value as EadCategoryId)}
                  className="w-full px-4 py-3 rounded-xl border text-sm focus:outline-none"
                  style={inputStyle}
                >
                  {EAD_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>{c.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="exp" className="block text-sm font-semibold mb-2" style={{ color: "var(--text-primary)" }}>
                  Current EAD expiry date (&ldquo;Card Expires&rdquo;)
                </label>
                <input
                  id="exp"
                  type="date"
                  value={expiryInput}
                  onChange={(e) => setExpiryInput(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border text-sm font-mono focus:outline-none"
                  style={inputStyle}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="months" className="block text-sm font-semibold mb-2" style={{ color: "var(--text-primary)" }}>
                    Processing time (months)
                  </label>
                  <input
                    id="months"
                    type="number"
                    min={0}
                    step={0.5}
                    value={monthsInput}
                    onChange={(e) => setMonthsInput(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border text-sm font-mono focus:outline-none"
                    style={inputStyle}
                  />
                  <p className="text-xs mt-1.5" style={{ color: "var(--text-muted)" }}>
                    Prefilled with USCIS&apos;s 80%-of-cases time ({PROCESSING_AS_OF}). Check{" "}
                    <a href="https://egov.uscis.gov/processing-times/" target="_blank" rel="noopener noreferrer" className="underline">your office&apos;s time</a>.
                  </p>
                </div>
                <div>
                  <label htmlFor="filing" className="block text-sm font-semibold mb-2" style={{ color: "var(--text-primary)" }}>
                    Planned filing date <span className="font-normal" style={{ color: "var(--text-muted)" }}>(optional)</span>
                  </label>
                  <input
                    id="filing"
                    type="date"
                    value={filingInput}
                    onChange={(e) => setFilingInput(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border text-sm font-mono focus:outline-none"
                    style={inputStyle}
                  />
                  <p className="text-xs mt-1.5" style={{ color: "var(--text-muted)" }}>
                    Leave blank to assume you file as early as allowed.
                  </p>
                </div>
              </div>
            </div>

            {result && expiry && (
              <div className="mt-8 space-y-3">
                {/* Verdict */}
                {status === "gap" && (
                  <div className="flex items-start gap-3 p-4 rounded-xl" style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)" }}>
                    <AlertTriangle size={16} className="flex-shrink-0 mt-0.5 text-red-500" />
                    <p className="text-sm text-red-600 dark:text-red-400 font-medium">
                      Likely gap of about {result.gapDays} days.{" "}
                      {result.gapEvenAtEarliest
                        ? `At current processing times, even filing on the first allowed day (${formatDate(result.earliestFiling)}) leaves roughly ${result.earliestGapDays} days without work authorization. See the steps below.`
                        : `File on ${formatDate(result.earliestFiling)} instead to avoid it.`}
                    </p>
                  </div>
                )}
                {status === "tight" && (
                  <div className="flex items-start gap-3 p-4 rounded-xl" style={{ background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.3)" }}>
                    <AlertTriangle size={16} className="flex-shrink-0 mt-0.5 text-amber-500" />
                    <p className="text-sm text-amber-700 dark:text-amber-400 font-medium">
                      Tight: approval is projected only {result.marginDays} days before your work authorization ends. Any delay or RFE could cause a gap — file as early as you can.
                    </p>
                  </div>
                )}
                {status === "ok" && (
                  <div className="flex items-start gap-3 p-4 rounded-xl" style={{ background: "rgba(10,92,74,0.08)", border: "1px solid rgba(10,92,74,0.2)" }}>
                    <CheckCircle2 size={16} className="flex-shrink-0 mt-0.5" style={{ color: "var(--color-forest)" }} />
                    <p className="text-sm font-medium" style={{ color: "var(--color-forest)" }}>
                      No gap projected — about {result.marginDays} days of buffer if you file on {formatDate(result.filingDate)}.
                    </p>
                  </div>
                )}
                {result.filingTooEarly && (
                  <div className="flex items-start gap-3 p-4 rounded-xl" style={{ background: "var(--bg-page-alt)" }}>
                    <Info size={16} className="flex-shrink-0 mt-0.5" style={{ color: "var(--text-muted)" }} />
                    <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
                      Your planned date is before {formatDate(result.earliestFiling)}. USCIS may reject a renewal filed earlier than {category.earliestFilingDays} days before expiry.
                    </p>
                  </div>
                )}
                {result.filingAfterExpiry && category.autoExtensionDays > 0 && (
                  <div className="flex items-start gap-3 p-4 rounded-xl" style={{ background: "var(--bg-page-alt)" }}>
                    <Info size={16} className="flex-shrink-0 mt-0.5" style={{ color: "var(--text-muted)" }} />
                    <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
                      Filing after your card expires loses the {category.autoExtensionDays}-day automatic extension. USCIS must receive the application before the expiry date.
                    </p>
                  </div>
                )}

                {/* Key dates */}
                <div className="space-y-2 pt-2">
                  {[
                    { label: `Earliest filing date (${category.earliestFilingDays} days out)`, date: result.earliestFiling, crit: true },
                    { label: "Your filing date", date: result.filingDate, crit: false },
                    { label: `Projected approval (~${months} months)`, date: result.projectedApproval, crit: false },
                    { label: "EAD expiry", date: expiry, crit: true },
                    ...(category.autoExtensionDays > 0 && !result.filingAfterExpiry
                      ? [{ label: `Automatic extension ends (+${category.autoExtensionDays} days)`, date: result.coveredUntil, crit: true }]
                      : []),
                  ].map(({ label, date, crit }) => (
                    <div key={label} className="flex items-center justify-between py-3 px-4 rounded-xl" style={{ background: "var(--bg-page-alt)" }}>
                      <p className="text-sm font-semibold" style={{ color: crit ? "var(--text-primary)" : "var(--text-secondary)" }}>{label}</p>
                      <p className="text-xs font-mono" style={{ color: "var(--text-muted)" }}>{formatDate(date)}</p>
                    </div>
                  ))}
                </div>

                {/* Tips */}
                <div className="pt-4">
                  <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: "var(--text-muted)" }}>
                    What to do — {category.short}
                  </p>
                  <ul className="space-y-2">
                    {category.tips.map((t) => (
                      <li key={t} className="flex items-start gap-2 text-sm" style={{ color: "var(--text-secondary)" }}>
                        <span className="text-forest dark:text-lime mt-0.5 flex-shrink-0">·</span>
                        <span>{t}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>

          {/* Explainer */}
          <div className="space-y-6 mb-10">
            <section>
              <h2 className="font-bold text-lg mb-2" style={{ color: "var(--text-primary)" }}>Why the filing date matters more now</h2>
              <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                Until late 2025, a timely renewal automatically extended most EADs for up to 540 days, so a slow USCIS decision rarely cost anyone their job. DHS removed that extension for renewals filed on or after October 30, 2025, and made the change permanent in a final rule effective October 14, 2026. Today, if your card expires before the new one is approved, you generally must stop working until it arrives. Only timely STEM OPT filings (180-day extension), TPS EADs extended by Federal Register notice, and renewals filed before October 30, 2025 still carry an extension.
              </p>
            </section>
            <section>
              <h2 className="font-bold text-lg mb-2" style={{ color: "var(--text-primary)" }}>Current processing times by category</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="border-b" style={{ borderColor: "var(--border-default)" }}>
                      <th className="text-left py-2 pr-3 font-semibold" style={{ color: "var(--text-primary)" }}>Category</th>
                      <th className="text-left py-2 pr-3 font-semibold" style={{ color: "var(--text-primary)" }}>80% decided within</th>
                      <th className="text-left py-2 font-semibold" style={{ color: "var(--text-primary)" }}>Gap risk if filed at 180 days</th>
                    </tr>
                  </thead>
                  <tbody style={{ color: "var(--text-secondary)" }}>
                    <tr className="border-b" style={{ borderColor: "var(--border-subtle)" }}><td className="py-2 pr-3">STEM OPT (c)(3)(C)</td><td className="py-2 pr-3">~5 months</td><td className="py-2">Low (180-day extension)</td></tr>
                    <tr className="border-b" style={{ borderColor: "var(--border-subtle)" }}><td className="py-2 pr-3">H-4 EAD with I-539</td><td className="py-2 pr-3">~6.5 months</td><td className="py-2">Moderate</td></tr>
                    <tr className="border-b" style={{ borderColor: "var(--border-subtle)" }}><td className="py-2 pr-3">(c)(9) pending I-485</td><td className="py-2 pr-3">~12–16.5 months</td><td className="py-2">High</td></tr>
                    <tr><td className="py-2 pr-3">H-4 EAD filed alone</td><td className="py-2 pr-3">~17.5 months</td><td className="py-2">Very high</td></tr>
                  </tbody>
                </table>
              </div>
              <p className="text-xs mt-2" style={{ color: "var(--text-muted)" }}>
                USCIS processing-time tool, read in {PROCESSING_AS_OF}. Times change monthly and vary by office.
              </p>
            </section>
          </div>

          {/* FAQ */}
          <div className="mb-10">
            <h2 className="font-bold text-lg mb-4" style={{ color: "var(--text-primary)" }}>Frequently asked questions</h2>
            <div className="space-y-3">
              {EAD_FAQS.map((f) => (
                <details key={f.q} className="card group cursor-pointer" style={{ padding: "1.25rem 1.5rem" }}>
                  <summary className="flex items-center justify-between font-semibold text-sm list-none cursor-pointer" style={{ color: "var(--text-primary)" }}>
                    {f.q}
                    <span className="text-xs font-bold ml-4 transition-all duration-200 group-open:rotate-45" style={{ color: "var(--text-muted)" }}>+</span>
                  </summary>
                  <p className="text-sm leading-relaxed mt-4 pt-4" style={{ color: "var(--text-secondary)", borderTop: "1px solid var(--border-subtle)" }}>{f.a}</p>
                </details>
              ))}
            </div>
          </div>

          {/* CTA */}
          <div className="p-8 rounded-2xl text-center" style={{ background: "var(--color-forest)" }}>
            <h2 className="font-bold text-xl mb-3" style={{ color: "#eef5f0" }}>Don&apos;t miss your 180-day window.</h2>
            <p className="text-sm mb-6" style={{ color: "rgba(238,245,240,0.7)" }}>
              DueVisa tracks your EAD automatically and emails you at 180, 90, 60, 30, and 7 days before expiry. Free for up to 3 documents.
            </p>
            <Link href="/signup" className="btn-primary-lime text-sm px-8 py-3 cursor-pointer inline-block">
              Start tracking free →
            </Link>
          </div>

          <div className="mt-6 p-4 rounded-xl" style={{ background: "var(--bg-page-alt)" }}>
            <p className="text-xs text-center" style={{ color: "var(--text-muted)" }}>
              Estimates only, based on published USCIS processing times — your case may be faster or slower. This tool is for informational purposes and is not legal advice. Consult a licensed immigration attorney about your situation.
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

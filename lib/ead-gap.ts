// EAD renewal gap-risk model.
// Processing times are USCIS "80% of cases completed within" figures, read from
// the USCIS Check Case Processing Times tool. Update PROCESSING_AS_OF when refreshed.

export const PROCESSING_AS_OF = "November 2026";

export type EadCategoryId = "c9" | "c26-with-i539" | "c26-alone" | "c3c" | "other";

export interface EadCategory {
  id: EadCategoryId;
  label: string;
  short: string;
  /** Default processing time in months (80% of cases). */
  defaultMonths: number;
  /** Days before expiry USCIS accepts the filing. */
  earliestFilingDays: number;
  /** Days of automatic work-authorization extension after expiry for a timely filing. */
  autoExtensionDays: number;
  /** Premium processing available (30 business days). */
  premium: boolean;
  tips: string[];
}

export const EAD_CATEGORIES: EadCategory[] = [
  {
    id: "c9",
    label: "(c)(9) — Pending green card (I-485)",
    short: "(c)(9)",
    defaultMonths: 12,
    earliestFilingDays: 180,
    autoExtensionDays: 0,
    premium: false,
    tips: [
      "File the day your 180-day window opens — there is no automatic extension.",
      "If you also hold H-1B or L-1 status, you can keep working on that status while the EAD is pending.",
      "If a gap is likely, ask your attorney about an expedite request (e.g. severe financial loss).",
      "Cards issued on or after Dec 5, 2025 are valid for at most 18 months, so plan to renew roughly every year.",
    ],
  },
  {
    id: "c26-with-i539",
    label: "(c)(26) — H-4 EAD, filed with I-539 extension",
    short: "H-4 (with I-539)",
    defaultMonths: 6.5,
    earliestFilingDays: 180,
    autoExtensionDays: 0,
    premium: false,
    tips: [
      "File the I-765 together with the H-4 I-539 (and the H-1B I-129 when possible) — bundled filings are processed much faster.",
      "Your H-4 EAD can never be valid past your H-4 I-94, so the I-539 extension matters as much as the I-765.",
      "There is no automatic extension for H-4 EADs filed on or after Oct 30, 2025.",
    ],
  },
  {
    id: "c26-alone",
    label: "(c)(26) — H-4 EAD, filed alone",
    short: "H-4 (alone)",
    defaultMonths: 17.5,
    earliestFilingDays: 180,
    autoExtensionDays: 0,
    premium: false,
    tips: [
      "Standalone H-4 EADs currently take far longer than 180 days — a gap is likely even if you file on day one.",
      "If your spouse's H-1B extension is coming up, file your I-765 bundled with the I-539 and I-129 instead.",
      "Your H-4 EAD can never be valid past your H-4 I-94.",
    ],
  },
  {
    id: "c3c",
    label: "(c)(3)(C) — STEM OPT extension",
    short: "STEM OPT",
    defaultMonths: 5,
    earliestFilingDays: 90,
    autoExtensionDays: 180,
    premium: true,
    tips: [
      "You can file up to 90 days before your OPT EAD expires, and USCIS must receive it before the expiry date.",
      "A timely STEM OPT filing still gives you a 180-day automatic extension of work authorization.",
      "Premium processing (30 business days) is available if you need the card faster.",
    ],
  },
  {
    id: "other",
    label: "Other category (enter your own processing time)",
    short: "Other",
    defaultMonths: 8,
    earliestFilingDays: 180,
    autoExtensionDays: 0,
    premium: false,
    tips: [
      "Check your exact category on the USCIS processing times page and enter it above.",
      "TPS-based EADs may be extended by Federal Register notice — check the notice for your country.",
    ],
  },
];

const DAY = 86400000;

export function addDays(d: Date, n: number) {
  return new Date(d.getTime() + n * DAY);
}

export function daysBetween(a: Date, b: Date) {
  return Math.round((b.getTime() - a.getTime()) / DAY);
}

export function monthsToDays(m: number) {
  return Math.round(m * 30.44);
}

export interface GapResult {
  earliestFiling: Date;
  filingDate: Date;
  projectedApproval: Date;
  /** Last day you can legally work on the current card (incl. auto-extension). */
  coveredUntil: Date;
  gapDays: number;
  /** Days of buffer between approval and end of coverage (negative = gap). */
  marginDays: number;
  /** True if even filing on the earliest day produces a gap. */
  gapEvenAtEarliest: boolean;
  earliestGapDays: number;
  /** Filing date that would just avoid a gap (may be before earliest filing). */
  latestSafeFiling: Date;
  filingTooEarly: boolean;
  filingAfterExpiry: boolean;
}

export function computeGap(
  cat: EadCategory,
  expiry: Date,
  processingMonths: number,
  plannedFiling: Date | null,
  today: Date,
): GapResult {
  const processingDays = monthsToDays(processingMonths);
  const earliestFiling = addDays(expiry, -cat.earliestFilingDays);
  const filingDate = plannedFiling ?? (today > earliestFiling ? today : earliestFiling);
  const filingAfterExpiry = filingDate > expiry;
  // Auto-extension only applies to timely (pre-expiry) filings.
  const ext = filingAfterExpiry ? 0 : cat.autoExtensionDays;
  const coveredUntil = addDays(expiry, ext);
  const projectedApproval = addDays(filingDate, processingDays);
  const marginDays = daysBetween(projectedApproval, coveredUntil);
  const gapDays = Math.max(0, -marginDays);
  const earliestApproval = addDays(earliestFiling, processingDays);
  const earliestCovered = addDays(expiry, cat.autoExtensionDays);
  const earliestGapDays = Math.max(0, daysBetween(earliestCovered, earliestApproval));
  return {
    earliestFiling,
    filingDate,
    projectedApproval,
    coveredUntil,
    gapDays,
    marginDays,
    gapEvenAtEarliest: earliestGapDays > 0,
    earliestGapDays,
    latestSafeFiling: addDays(earliestCovered, -processingDays),
    filingTooEarly: filingDate < earliestFiling,
    filingAfterExpiry,
  };
}

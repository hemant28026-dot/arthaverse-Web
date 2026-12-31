export const formatINR = (value: number): string =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.round(value));

export const formatIndianNumber = (value: number): string =>
  new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(Math.round(value));

export const MAX_AMOUNT = 1_000_000_000; // ₹100 crore safety ceiling
export const MAX_RATE = 50;
export const MAX_MONTHS = 480;

export interface EmiResult {
  emi: number;
  totalInterest: number;
  totalPayable: number;
  principal: number;
  months: number;
}

/** Standard reducing-balance EMI. Returns null for inputs that cannot be calculated. */
export function calculateEmi(principal: number, annualRatePct: number, months: number): EmiResult | null {
  if (![principal, annualRatePct, months].every(Number.isFinite)) return null;
  if (principal <= 0 || principal > MAX_AMOUNT) return null;
  if (annualRatePct < 0 || annualRatePct > MAX_RATE) return null;
  if (months < 1 || months > MAX_MONTHS || !Number.isInteger(months)) return null;
  const r = annualRatePct / 12 / 100;
  const growth = Math.pow(1 + r, months);
  const emi =
    r === 0 || growth === 1 ? principal / months : (principal * r * growth) / (growth - 1);
  if (!Number.isFinite(emi)) return null;
  const totalPayable = emi * months;
  return { emi, totalPayable, totalInterest: totalPayable - principal, principal, months };
}

export const toMonths = (tenure: number, unit: "years" | "months"): number =>
  unit === "years" ? Math.round(tenure * 12) : Math.round(tenure);

/** Share of income assumed to be available for all EMIs. An illustration, not a lender rule. */
export const INCOME_SHARE_FOR_EMI: Record<string, number> = {
  Salaried: 0.5,
  "Self-employed": 0.45,
  "Business owner": 0.45,
  Professional: 0.45,
  Other: 0.4,
};

export interface EligibilityResult {
  affordableEmi: number;
  indicativeAmount: number;
  incomeShare: number;
}

export function estimateEligibility(input: {
  monthlyIncome: number;
  existingEmis: number;
  annualRatePct: number;
  months: number;
  employmentType: string;
}): EligibilityResult | null {
  const { monthlyIncome, existingEmis, annualRatePct, months, employmentType } = input;
  if (![monthlyIncome, existingEmis, annualRatePct, months].every(Number.isFinite)) return null;
  if (monthlyIncome <= 0 || monthlyIncome > MAX_AMOUNT || existingEmis < 0) return null;
  if (annualRatePct < 0 || annualRatePct > MAX_RATE) return null;
  if (months < 1 || months > MAX_MONTHS) return null;
  const incomeShare = INCOME_SHARE_FOR_EMI[employmentType] ?? 0.4;
  const affordableEmi = Math.max(0, monthlyIncome * incomeShare - existingEmis);
  const r = annualRatePct / 12 / 100;
  const growth = Math.pow(1 + r, months);
  const indicativeAmount =
    r === 0 || growth === 1
      ? affordableEmi * months
      : (affordableEmi * (growth - 1)) / (r * growth);
  if (!Number.isFinite(indicativeAmount)) return null;
  return { affordableEmi, indicativeAmount, incomeShare };
}

/** Accepts 10-digit Indian mobile numbers, optionally written with +91, 91 or 0 and spaces/dashes. */
export function normaliseIndianMobile(raw: string): string | null {
  const digits = raw.replace(/[\s\-()]/g, "").replace(/^\+?91(?=\d{10}$)/, "").replace(/^0(?=\d{10}$)/, "");
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}

import { describe, expect, it } from "vitest";
import { calculateEmi, estimateEligibility, formatINR, normaliseIndianMobile, toMonths } from "@/lib/finance";

describe("EMI calculator", () => {
  it("uses the reducing-balance formula", () => {
    // ₹10,00,000 at 10% for 120 months → EMI ≈ ₹13,215.07
    const r = calculateEmi(1_000_000, 10, 120);
    expect(r?.emi).toBeCloseTo(13215.07, 1);
    expect(r?.totalPayable).toBeCloseTo(13215.07 * 120, -1);
    expect(r?.totalInterest).toBeCloseTo(585808.8, -1);
  });
  it("handles zero interest safely", () => {
    expect(calculateEmi(120000, 0, 12)).toMatchObject({ emi: 10000, totalInterest: 0 });
  });
  it("rejects negative, zero and oversized inputs", () => {
    expect(calculateEmi(-5, 10, 12)).toBeNull();
    expect(calculateEmi(100000, -1, 12)).toBeNull();
    expect(calculateEmi(100000, 10, 0)).toBeNull();
    expect(calculateEmi(1e15, 10, 12)).toBeNull();
    expect(calculateEmi(Number.NaN, 10, 12)).toBeNull();
  });
  it("returns finite results for rates too small to represent in the annuity denominator", () => {
    expect(calculateEmi(120000, 1e-300, 12)?.emi).toBeCloseTo(10000, 5);
  });
  it("converts years to months", () => {
    expect(toMonths(20, "years")).toBe(240);
    expect(toMonths(18, "months")).toBe(18);
  });
  it("formats rupees the Indian way", () => {
    expect(formatINR(500000)).toBe("₹5,00,000");
    expect(formatINR(10000000)).toBe("₹1,00,00,000");
  });
});

describe("loan eligibility", () => {
  it("handles zero and numerically tiny rates without invalid results", () => {
    const zeroRate = estimateEligibility({
      monthlyIncome: 60000,
      existingEmis: 0,
      annualRatePct: 0,
      months: 120,
      employmentType: "Salaried",
    });
    const tinyRate = estimateEligibility({
      monthlyIncome: 60000,
      existingEmis: 0,
      annualRatePct: 1e-300,
      months: 120,
      employmentType: "Salaried",
    });
    expect(zeroRate?.indicativeAmount).toBe(3_600_000);
    expect(tinyRate?.indicativeAmount).toBe(3_600_000);
  });

  it("rejects invalid eligibility inputs", () => {
    expect(estimateEligibility({
      monthlyIncome: 60000,
      existingEmis: -1,
      annualRatePct: 10,
      months: 120,
      employmentType: "Salaried",
    })).toBeNull();
    expect(estimateEligibility({
      monthlyIncome: 60000,
      existingEmis: 0,
      annualRatePct: 10,
      months: 0,
      employmentType: "Salaried",
    })).toBeNull();
  });
});

describe("Indian mobile numbers", () => {
  it("accepts valid numbers in common forms", () => {
    expect(normaliseIndianMobile("9876543210")).toBe("9876543210");
    expect(normaliseIndianMobile("+91 98765 43210")).toBe("9876543210");
    expect(normaliseIndianMobile("09876543210")).toBe("9876543210");
  });
  it("rejects invalid numbers", () => {
    expect(normaliseIndianMobile("12345")).toBeNull();
    expect(normaliseIndianMobile("5876543210")).toBeNull();
    expect(normaliseIndianMobile("98765432101")).toBeNull();
  });
});

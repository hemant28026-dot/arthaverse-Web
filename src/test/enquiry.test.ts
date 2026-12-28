import { describe, expect, it } from "vitest";
import { loanEnquirySchema } from "@/lib/enquiry-schema";

const validLoanEnquiry = {
  kind: "loan" as const,
  fullName: "Asha Rao",
  mobile: "9876543210",
  email: "asha@example.com",
  city: "Pune",
  loanType: "Personal Loan",
  loanAmount: 250000,
  employmentType: "Salaried",
  monthlyIncome: 75000,
  message: "Please contact me about the repayment options.",
  consent: true as const,
  sourcePage: "contact",
  website: "",
};

describe("loan enquiry validation", () => {
  it("accepts a complete, consented enquiry", () => {
    expect(loanEnquirySchema.safeParse(validLoanEnquiry).success).toBe(true);
  });

  it("rejects invalid mobile numbers, missing consent and invalid amounts", () => {
    expect(loanEnquirySchema.safeParse({ ...validLoanEnquiry, mobile: "123" }).success).toBe(false);
    expect(loanEnquirySchema.safeParse({ ...validLoanEnquiry, consent: false }).success).toBe(false);
    expect(loanEnquirySchema.safeParse({ ...validLoanEnquiry, loanAmount: -1 }).success).toBe(false);
  });

  it("does not require loan-only fields for credit score assistance", () => {
    const result = loanEnquirySchema.safeParse({
      ...validLoanEnquiry,
      kind: "credit_score",
      loanType: "",
      loanAmount: null,
      employmentType: "",
      monthlyIncome: null,
    });
    expect(result.success).toBe(true);
  });
});

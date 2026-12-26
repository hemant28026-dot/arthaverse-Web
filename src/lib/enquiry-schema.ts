import { z } from "zod";
import { normaliseIndianMobile } from "./finance";
import { EMPLOYMENT_TYPES, LOAN_TYPES } from "./site";

const optionalAmount = z
  .union([z.number().positive("Enter an amount above zero").max(1_000_000_000, "Amount is too large"), z.null()])
  .optional();

export const enquirySchema = z.object({
  kind: z.enum(["loan", "credit_score", "general"]),
  fullName: z.string().trim().min(2, "Please enter your full name").max(100, "Name is too long"),
  mobile: z
    .string()
    .trim()
    .refine((v) => normaliseIndianMobile(v) !== null, "Enter a valid 10-digit Indian mobile number"),
  email: z.union([z.literal(""), z.string().trim().email("Enter a valid email address").max(255)]),
  city: z.string().trim().min(2, "Please enter your city or location").max(100),
  loanType: z.union([z.literal(""), z.enum(LOAN_TYPES)]),
  loanAmount: optionalAmount,
  employmentType: z.union([z.literal(""), z.enum(EMPLOYMENT_TYPES)]),
  monthlyIncome: optionalAmount,
  message: z.string().trim().max(1000, "Message must be under 1000 characters"),
  consent: z.literal(true, { message: "Please give your consent so we can contact you" }),
  sourcePage: z.string().max(120),
  website: z.string().max(200), // hidden field; people leave it empty
});

export const loanEnquirySchema = enquirySchema.superRefine((v, ctx) => {
  if (v.kind !== "loan") return;
  if (!v.loanType) ctx.addIssue({ code: "custom", path: ["loanType"], message: "Please choose a loan type" });
  if (v.loanAmount == null)
    ctx.addIssue({ code: "custom", path: ["loanAmount"], message: "Please enter the loan amount you need" });
  if (!v.employmentType)
    ctx.addIssue({ code: "custom", path: ["employmentType"], message: "Please choose your employment type" });
});

export type EnquiryInput = z.infer<typeof enquirySchema>;

import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MoneyInput, parseMoneyInput } from "@/components/site/MoneyInput";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CtaBand, DisclaimerNote, PageHero, Section, SectionHeading } from "@/components/site/blocks";
import { SiteLayout } from "@/components/site/SiteLayout";
import { MAX_AMOUNT, MAX_MONTHS, MAX_RATE, estimateEligibility, formatINR } from "@/lib/finance";
import { EMPLOYMENT_TYPES, LOAN_TYPES, seo } from "@/lib/site";

export const Route = createFileRoute("/loan-eligibility")({
  head: () => ({
    meta: seo("Loan Eligibility Estimator", "An indicative estimate of the loan amount your income may support, with the assumptions explained. Not an offer or approval from any lender."),
  }),
  component: LoanEligibilityPage,
});

const DEFAULTS = { income: "60,000", emis: "0", rate: "10", years: "10", employment: "Salaried", loanType: "Home Loan" };

export function LoanEligibilityPage() {
  const [v, setV] = useState(DEFAULTS);
  const income = parseMoneyInput(v.income);
  const emis = parseMoneyInput(v.emis);
  const rate = Number(v.rate);
  const years = Number(v.years);
  const resetState = v.income === "0" && v.emis === "0" && v.rate === "0" && v.years === "0";
  const valid = resetState || ([v.income, v.emis, v.rate, v.years].every((x) => x.trim() !== "") &&
    [income, emis, rate, years].every(Number.isFinite) &&
    income > 0 && income <= MAX_AMOUNT && emis >= 0 &&
    rate >= 0 && rate <= MAX_RATE && years >= 1 && years <= MAX_MONTHS / 12);
  const resetShare = estimateEligibility({ monthlyIncome: 1, existingEmis: 0, annualRatePct: 0, months: 1, employmentType: v.employment })?.incomeShare ?? 0;
  const result = valid
    ? resetState ? { indicativeAmount: 0, affordableEmi: 0, incomeShare: resetShare } : estimateEligibility({
        monthlyIncome: income,
        existingEmis: emis,
        annualRatePct: rate,
        months: Math.round(years * 12),
        employmentType: v.employment,
      })
    : null;
  const set = (k: keyof typeof DEFAULTS) => (value: string) => setV((s) => ({ ...s, [k]: value }));
  const field = "h-12 text-base";
  return (
    <SiteLayout>
      <PageHero eyebrow="Financial tools" title="Loan Eligibility Estimator" intro="A rough, indicative idea of what your income may support. Lenders carry out their own assessment and may reach a different figure." />
      <Section>
        <div className="grid gap-8 rounded-2xl border border-border bg-card p-6 shadow-elegant md:p-8 lg:grid-cols-2">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <Label htmlFor="el-type">Loan category</Label>
              <Select value={v.loanType} onValueChange={set("loanType")}>
                <SelectTrigger id="el-type" className={field}><SelectValue /></SelectTrigger>
                <SelectContent>{LOAN_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="el-emp">Employment type</Label>
              <Select value={v.employment} onValueChange={set("employment")}>
                <SelectTrigger id="el-emp" className={field}><SelectValue /></SelectTrigger>
                <SelectContent>{EMPLOYMENT_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="el-income">Monthly income (₹)</Label>
              <MoneyInput id="el-income" min={0} max={MAX_AMOUNT} className={field} value={v.income} onChange={set("income")} />
            </div>
            <div>
              <Label htmlFor="el-emis">Existing monthly EMIs (₹)</Label>
              <MoneyInput id="el-emis" min={0} className={field} value={v.emis} onChange={set("emis")} />
            </div>
            <div>
              <Label htmlFor="el-rate">Approximate interest rate (%)</Label>
              <Input id="el-rate" type="number" min={0} max={MAX_RATE} step="0.1" inputMode="decimal" className={field} value={v.rate} onChange={(e) => set("rate")(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="el-years">Preferred tenure (years)</Label>
              <Input id="el-years" type="number" min={1} max={40} inputMode="numeric" className={field} value={v.years} onChange={(e) => set("years")(e.target.value)} />
            </div>
            <div className="sm:col-span-2">
              <Button variant="outline" size="lg" onClick={() => setV((s) => ({ ...s, income: "0", emis: "0", rate: "0", years: "0" }))}><RotateCcw aria-hidden /> Reset</Button>
            </div>
          </div>
          <div className="rounded-xl bg-secondary p-6" aria-live="polite">
            {result ? (
              <>
                <p className="text-sm font-semibold tracking-widest text-muted-foreground uppercase">Indicative loan amount</p>
                <p className="mt-1 font-display text-4xl font-semibold text-primary md:text-5xl">{formatINR(result.indicativeAmount)}</p>
                <p className="mt-2 font-medium">for a {v.loanType}, as an estimate only</p>
                <dl className="mt-6 space-y-3 text-[0.95rem]">
                  <div className="flex justify-between gap-3"><dt>EMI your income may support</dt><dd className="font-semibold">{formatINR(result.affordableEmi)}</dd></div>
                  <div className="flex justify-between gap-3"><dt>Share of income assumed for EMIs</dt><dd className="font-semibold">{Math.round(result.incomeShare * 100)}%</dd></div>
                </dl>
                {result.affordableEmi === 0 && (
                  <p className="mt-4 font-medium text-destructive">Your existing EMIs already use the share of income assumed here, so the estimate is zero.</p>
                )}
                <Button asChild variant="gold" size="xl" className="mt-6"><Link to="/contact">Submit an enquiry for assistance</Link></Button>
              </>
            ) : (
              <p role="alert" className="font-semibold text-destructive">
                Please enter valid values: income above zero, EMIs of zero or more, a rate between 0% and 50% and a tenure of 1 to 40 years.
              </p>
            )}
          </div>
        </div>
        <div className="mt-10 grid gap-8 lg:grid-cols-2">
          <div>
            <SectionHeading title="Assumptions used" />
            <ul className="list-disc space-y-2 pl-5">
              <li>A fixed share of monthly income is treated as available for all EMIs: 50% for salaried applicants, 45% for self-employed, business owners and professionals, and 40% for others. These are illustrations chosen by us, not rules of any lender.</li>
              <li>Your existing EMIs are subtracted from that share.</li>
              <li>The remaining amount is converted into a loan amount using the interest rate and tenure you enter.</li>
              <li>The loan category is not used in the calculation. Lenders apply different rules to each category.</li>
            </ul>
          </div>
          <div className="space-y-4">
            <SectionHeading title="Please read this" />
            <DisclaimerNote>
              This is an estimate, not an approved offer and not official lender eligibility. Each bank or NBFC conducts its own
              assessment of income, credit history, age, documents and security, and may offer a different amount or decline
              the application.
            </DisclaimerNote>
          </div>
        </div>
      </Section>
      <CtaBand title="Want a proper assessment of your options?" />
    </SiteLayout>
  );
}

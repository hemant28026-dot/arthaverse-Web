import { createFileRoute } from "@tanstack/react-router";
import { CtaBand, DisclaimerNote, PageHero, Section, SectionHeading } from "@/components/site/blocks";
import { EmiCalculator } from "@/components/site/EmiCalculator";
import { SiteLayout } from "@/components/site/SiteLayout";
import { seo } from "@/lib/site";

export const Route = createFileRoute("/emi-calculator")({
  head: () => ({
    meta: seo("EMI Calculator", "Calculate your estimated monthly EMI, total interest and total payment for any loan using the standard reducing-balance method."),
  }),
  component: Page,
});

function Page() {
  return (
    <SiteLayout>
      <PageHero eyebrow="Financial tools" title="EMI Calculator" intro="See how the loan amount, interest rate and tenure change your monthly instalment. Results update as you type." />
      <Section>
        <EmiCalculator />
        <div className="mt-10 grid gap-8 lg:grid-cols-2">
          <div>
            <SectionHeading title="How the EMI is calculated" />
            <p>An EMI (Equated Monthly Instalment) is the fixed amount you pay every month. We use the standard reducing-balance formula:</p>
            <p className="mt-4 rounded-xl bg-secondary p-4 font-mono text-[0.95rem]">EMI = P × r × (1 + r)ⁿ ÷ ((1 + r)ⁿ − 1)</p>
            <ul className="mt-4 space-y-1.5">
              <li><strong>P</strong> is the principal, the amount you borrow.</li>
              <li><strong>r</strong> is the monthly interest rate (annual rate ÷ 12 ÷ 100).</li>
              <li><strong>n</strong> is the number of monthly instalments.</li>
            </ul>
            <p className="mt-4 text-muted-foreground">At 0% interest, the EMI is simply the principal divided by the number of months.</p>
          </div>
          <div className="space-y-4">
            <SectionHeading title="Good to know" />
            <p>A longer tenure reduces the EMI but increases the total interest you pay. A shorter tenure does the opposite.</p>
            <p>The interest rate you enter is your own assumption. Arthaverse does not set or quote interest rates.</p>
            <DisclaimerNote>
              This EMI is an estimate. Actual lender calculations may differ because of lender-specific terms, fees and other
              charges.
            </DisclaimerNote>
          </div>
        </div>
      </Section>
      <CtaBand title="Want help choosing a suitable loan?" />
    </SiteLayout>
  );
}

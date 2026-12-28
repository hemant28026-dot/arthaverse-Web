import { createFileRoute } from "@tanstack/react-router";
import { LoanAffordabilityCalculator } from "@/components/site/FinancialCalculators";
import { CtaBand, PageHero, Section } from "@/components/site/blocks";
import { SiteLayout } from "@/components/site/SiteLayout";
import { seo } from "@/lib/site";

export const Route = createFileRoute("/loan-affordability-calculator")({
  head: () => ({ meta: seo("Loan Affordability Calculator", "Estimate an affordable loan amount from monthly income, existing EMIs, expenses, interest rate and tenure.") }),
  component: Page,
});

function Page() {
  return (
    <SiteLayout>
      <PageHero eyebrow="Financial tools" title="Loan Affordability Calculator" intro="Estimate a loan amount that may fit your monthly income, current commitments and expenses." />
      <Section>
        <LoanAffordabilityCalculator />
      </Section>
      <CtaBand title="Want help understanding your loan options?" />
    </SiteLayout>
  );
}

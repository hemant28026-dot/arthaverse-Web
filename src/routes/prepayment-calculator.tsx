import { createFileRoute } from "@tanstack/react-router";
import { PrepaymentCalculator } from "@/components/site/FinancialCalculators";
import { CtaBand, PageHero, Section } from "@/components/site/blocks";
import { SiteLayout } from "@/components/site/SiteLayout";
import { seo } from "@/lib/site";

export const Route = createFileRoute("/prepayment-calculator")({
  head: () => ({ meta: seo("Prepayment Calculator", "Estimate how lump-sum and recurring extra loan payments may reduce total interest and repayment tenure.") }),
  component: Page,
});

function Page() {
  return (
    <SiteLayout>
      <PageHero eyebrow="Financial tools" title="Prepayment Calculator" intro="Explore how a lump-sum prepayment and regular extra payments can affect loan interest and payoff time." />
      <Section>
        <PrepaymentCalculator />
      </Section>
      <CtaBand title="Want guidance on your repayment plan?" />
    </SiteLayout>
  );
}

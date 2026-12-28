import { createFileRoute } from "@tanstack/react-router";
import { BalanceTransferAnalyzer } from "@/components/site/FinancialCalculators";
import { CtaBand, PageHero, Section } from "@/components/site/blocks";
import { SiteLayout } from "@/components/site/SiteLayout";
import { seo } from "@/lib/site";

export const Route = createFileRoute("/balance-transfer-analyzer")({
  head: () => ({ meta: seo("Balance Transfer Analyzer", "Compare your current loan cost with a proposed balance transfer, including estimated EMI, fees, net savings and break-even period.") }),
  component: Page,
});

function Page() {
  return (
    <SiteLayout>
      <PageHero eyebrow="Financial tools" title="Balance Transfer Analyzer" intro="Compare the remaining cost of your current loan with a proposed transfer, including one-time charges." />
      <Section>
        <BalanceTransferAnalyzer />
      </Section>
      <CtaBand title="Need help comparing loan options?" />
    </SiteLayout>
  );
}

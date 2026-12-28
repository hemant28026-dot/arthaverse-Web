import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowLeftRight, Calculator, CircleDollarSign, Gauge, ShieldCheck, TrendingDown } from "lucide-react";
import { CtaBand, PageHero, Section } from "@/components/site/blocks";
import { SiteLayout } from "@/components/site/SiteLayout";
import { seo } from "@/lib/site";

export const Route = createFileRoute("/financial-tools")({
  head: () => ({
    meta: seo("Financial Tools", "Explore six practical Arthaverse financial tools, including EMI, affordability, balance transfer and prepayment calculators."),
  }),
  component: Tools,
});

const TOOLS = [
  { to: "/emi-calculator", icon: Calculator, title: "EMI Calculator", text: "Estimate your monthly instalment, total interest and total repayment for a loan." },
  { to: "/loan-eligibility", icon: Gauge, title: "Loan Eligibility Estimator", text: "Get an indicative idea of the loan amount your income may support." },
  { to: "/credit-score", icon: ShieldCheck, title: "Credit Score Assistance", text: "Understand your credit score and request guidance from our team.", action: "Open Tool" },
  { to: "/loan-affordability-calculator", icon: CircleDollarSign, title: "Loan Affordability Calculator", text: "Estimate a comfortable loan amount from your income, existing EMIs, expenses, rate and tenure." },
  { to: "/balance-transfer-analyzer", icon: ArrowLeftRight, title: "Balance Transfer Analyzer", text: "Compare your current loan with a proposed transfer, including charges, savings and break-even." },
  { to: "/prepayment-calculator", icon: TrendingDown, title: "Prepayment Calculator", text: "See how lump-sum and recurring extra payments may reduce interest and loan tenure." },
] as const;

function Tools() {
  return (
    <SiteLayout>
      <PageHero eyebrow="Financial tools" title="Tools that help you plan" intro="Use these free tools before you apply. They give estimates to help you think, not offers from a lender." />
      <Section>
        <div className="grid auto-rows-fr gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {TOOLS.map((t) => (
            <Link key={t.to} to={t.to} className="group flex h-full min-h-72 flex-col rounded-2xl border border-[#d8c58f] bg-[#fbf7ed] p-6 shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:border-[#bd9748] hover:shadow-xl hover:shadow-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#bd9748] focus-visible:ring-offset-4">
              <span className="grid size-14 place-items-center rounded-2xl bg-primary text-[#e5c56d] shadow-sm transition-transform duration-300 group-hover:scale-105">
                <t.icon className="size-7" aria-hidden />
              </span>
              <h2 className="mt-5 min-h-14 text-xl leading-tight font-semibold text-primary md:text-2xl">{t.title}</h2>
              <p className="mt-2 flex-1 leading-relaxed text-muted-foreground">{t.text}</p>
              <span className="mt-auto inline-flex items-center gap-2 pt-6 font-semibold text-primary">
                {"action" in t ? t.action : "Open Calculator"} <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
              </span>
            </Link>
          ))}
        </div>
      </Section>
      <CtaBand />
    </SiteLayout>
  );
}

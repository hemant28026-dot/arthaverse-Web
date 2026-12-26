import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Calculator, Gauge, ShieldCheck } from "lucide-react";
import { CtaBand, PageHero, Section, SectionHeading } from "@/components/site/blocks";
import { SiteLayout } from "@/components/site/SiteLayout";
import { seo } from "@/lib/site";

export const Route = createFileRoute("/financial-tools")({
  head: () => ({
    meta: seo("Financial Tools", "Free working tools from Arthaverse: EMI calculator, loan eligibility estimator and credit score guidance."),
  }),
  component: Tools,
});

const TOOLS = [
  { to: "/emi-calculator", icon: Calculator, title: "EMI Calculator", text: "Enter the loan amount, interest rate and tenure to see the estimated monthly instalment, total interest and total payment. Works for home, personal, business and other loans." },
  { to: "/loan-eligibility", icon: Gauge, title: "Loan Eligibility Estimator", text: "Get an indicative idea of the loan amount your income may support, with every assumption explained." },
  { to: "/credit-score", icon: ShieldCheck, title: "Credit Score Assistance", text: "Understand what a CIBIL score is, what affects it and how to request assistance from our team." },
] as const;

const COMING = ["Balance Transfer Comparison", "Down Payment Calculator", "Loan Prepayment Calculator", "Simple Savings Calculator"];

function Tools() {
  return (
    <SiteLayout>
      <PageHero eyebrow="Financial tools" title="Tools that help you plan" intro="Use these free tools before you apply. They give estimates to help you think, not offers from a lender." />
      <Section>
        <div className="grid gap-6 md:grid-cols-3">
          {TOOLS.map((t) => (
            <Link key={t.to} to={t.to} className="group flex flex-col rounded-2xl border border-border bg-card p-7 transition-all hover:-translate-y-1 hover:border-gold hover:shadow-elegant">
              <t.icon className="size-9 text-warning" aria-hidden />
              <h2 className="mt-4 text-2xl font-semibold text-primary">{t.title}</h2>
              <p className="mt-2 text-muted-foreground">{t.text}</p>
              <span className="mt-auto inline-flex items-center gap-1 pt-5 font-semibold text-primary group-hover:underline">
                Open tool <ArrowRight className="size-4" aria-hidden />
              </span>
            </Link>
          ))}
        </div>
      </Section>
      <Section tone="soft">
        <SectionHeading title="More tools planned" intro="These are not available yet. We will add them here once they are built and tested." />
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {COMING.map((c) => (
            <li key={c} className="rounded-xl border border-dashed border-input bg-card p-4 text-muted-foreground">
              {c} <span className="block text-sm">Coming later</span>
            </li>
          ))}
        </ul>
      </Section>
      <CtaBand />
    </SiteLayout>
  );
}

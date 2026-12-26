import { createFileRoute } from "@tanstack/react-router";
import { ShieldAlert } from "lucide-react";
import { BulletList, DisclaimerNote, FaqList, PageHero, Section, SectionHeading } from "@/components/site/blocks";
import { EnquiryForm } from "@/components/site/EnquiryForm";
import { SiteLayout } from "@/components/site/SiteLayout";
import { seo } from "@/lib/site";

export const Route = createFileRoute("/credit-score")({
  head: () => ({
    meta: seo("Credit Score and CIBIL Assistance", "Understand what a CIBIL score is, what affects your credit health and how to request credit score assistance from Arthaverse."),
  }),
  component: Page,
});

const QA = [
  { q: "What is a CIBIL score?", a: "It is a three-digit number, generally between 300 and 900, issued by the credit bureau TransUnion CIBIL. It summarises how you have handled loans and credit cards in the past. A higher score generally indicates a stronger repayment record." },
  { q: "What is a credit bureau?", a: "A credit bureau (credit information company) collects repayment information from banks and NBFCs and prepares credit reports and scores. India has several licensed bureaus, including TransUnion CIBIL, Experian, Equifax and CRIF High Mark." },
  { q: "Why does a credit score matter?", a: "Lenders usually check your credit report when you apply for a loan or credit card. It helps them judge how reliably you have repaid in the past." },
  { q: "How can a credit score influence loan applications?", a: "A stronger score can improve the chance of approval and the terms a lender is willing to offer. A weaker score may lead to a lower amount, different terms or a declined application. Each lender applies its own policy." },
  { q: "Why does repayment history matter?", a: "Paying EMIs and card dues on time is one of the most important factors. Late or missed payments are recorded and can lower your score." },
  { q: "How can credit utilisation affect credit health?", a: "Utilisation is how much of your available credit limit you use. Regularly using a very large part of your card limit can be read as dependence on credit." },
  { q: "Why should I review my credit report?", a: "Reports can contain errors, such as a closed loan shown as open. Checking your own report lets you spot mistakes and raise a dispute with the bureau." },
];

function Page() {
  return (
    <SiteLayout>
      <PageHero eyebrow="Credit score assistance" title="Understand and look after your credit score" intro="Clear, practical information about CIBIL scores and credit reports, and a simple way to ask our team for guidance." />
      <Section>
        <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr]">
          <div className="space-y-10">
            <div>
              <SectionHeading title="Credit score basics" />
              <FaqList items={QA} />
            </div>
            <div className="grid gap-8 md:grid-cols-2">
              <div>
                <h2 className="text-2xl font-semibold text-primary">What affects your score</h2>
                <div className="mt-4">
                  <BulletList items={["Repayment history on loans and cards", "Credit utilisation on cards and limits", "Length of your credit history", "Mix of secured and unsecured credit", "Number of recent loan or card applications"]} />
                </div>
              </div>
              <div>
                <h2 className="text-2xl font-semibold text-primary">Common mistakes to avoid</h2>
                <div className="mt-4">
                  <BulletList items={["Missing or delaying EMI and card payments", "Paying only the minimum due on cards for long periods", "Applying to many lenders within a short time", "Ignoring errors in your credit report", "Closing your oldest, well-managed accounts without need"]} />
                </div>
              </div>
            </div>
            <div>
              <h2 className="text-2xl font-semibold text-primary">General tips for better credit health</h2>
              <div className="mt-4">
                <BulletList items={["Pay every EMI and card bill on or before the due date", "Keep card usage well below your limit", "Borrow only what you need and can repay", "Check your credit report periodically and dispute mistakes with the bureau", "Give it time: credit health improves gradually with consistent repayment"]} />
              </div>
            </div>
            <div role="note" className="flex gap-3 rounded-2xl border-2 border-warning/60 bg-accent/60 p-6">
              <ShieldAlert className="mt-1 size-6 shrink-0 text-warning" aria-hidden />
              <div className="space-y-2">
                <p className="font-semibold">What we do and do not do</p>
                <p>Arthaverse does not generate credit scores and cannot retrieve your official score on its own. Official scores and reports come only from licensed credit bureaus or their authorised services.</p>
                <p>We will never ask for your OTP, banking or credit-bureau password, card PIN or UPI PIN. Please do not share them with anyone.</p>
              </div>
            </div>
            <DisclaimerNote>
              This page is general education, not financial advice. Improvement in a credit score cannot be guaranteed.
            </DisclaimerNote>
          </div>
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <EnquiryForm kind="credit_score" sourcePage="credit-score" />
          </aside>
        </div>
      </Section>
    </SiteLayout>
  );
}

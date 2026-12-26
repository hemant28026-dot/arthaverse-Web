import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BulletList, ContactButtons, DisclaimerNote, FaqList, PageHero, Section } from "@/components/site/blocks";
import { EnquiryForm } from "@/components/site/EnquiryForm";
import { SiteLayout } from "@/components/site/SiteLayout";
import { LOAN_NOTE, getLoan } from "@/lib/loans";
import { LOAN_TYPES, seo } from "@/lib/site";

export const Route = createFileRoute("/loan-services/$slug")({
  loader: ({ params }) => {
    const loan = getLoan(params.slug);
    if (!loan) throw notFound();
    return loan;
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? seo(`${loaderData.name} Assistance`, loaderData.short)
      : [{ title: "Loan not found | Arthaverse Financial Services" }, { name: "robots", content: "noindex" }],
  }),
  notFoundComponent: () => (
    <SiteLayout>
      <Section>
        <h1 className="text-3xl font-semibold text-primary">We could not find that loan page</h1>
        <Button asChild className="mt-6" size="lg">
          <Link to="/loan-services">See all loan services</Link>
        </Button>
      </Section>
    </SiteLayout>
  ),
  errorComponent: () => (
    <SiteLayout>
      <Section>
        <h1 className="text-3xl font-semibold text-primary">This page did not load</h1>
        <p className="mt-2">Please refresh the page and try again.</p>
      </Section>
    </SiteLayout>
  ),
  component: LoanDetail,
});

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-6 md:p-7">
      <h2 className="text-2xl font-semibold text-primary">{title}</h2>
      <div className="mt-4">{children}</div>
    </div>
  );
}

const ASSIST_STEPS = [
  "You submit an enquiry with your basic details.",
  "Our team reviews it and a representative contacts you.",
  "We tell you which documents are needed and help you organise them.",
  "The application is submitted to an appropriate lender, where applicable.",
  "The lender evaluates it and communicates its decision. We keep you updated throughout.",
];

function LoanDetail() {
  const loan = Route.useLoaderData();
  const loanType = LOAN_TYPES.find((t) => t === loan.name || (loan.slug === "working-capital" && t === "Working Capital Loan")) ?? "";
  return (
    <SiteLayout>
      <PageHero eyebrow="Loan services" title={loan.name} intro={loan.short}>
        <Button asChild variant="gold" size="xl">
          <a href="#enquire">Enquire about {loan.name}</a>
        </Button>
        <ContactButtons onDark message={`Hello Arthaverse Financial Services, I would like to know more about ${loan.name} assistance.`} />
      </PageHero>
      <Section>
        <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
          <div className="space-y-6">
            <Block title="Loan overview">
              <div className="space-y-4">
                {loan.overview.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </Block>
            {loan.riskNote && (
              <div role="note" className="flex gap-3 rounded-2xl border-2 border-warning/60 bg-accent/60 p-6">
                <AlertTriangle className="mt-1 size-6 shrink-0 text-warning" aria-hidden />
                <p className="font-medium">{loan.riskNote}</p>
              </div>
            )}
            <Block title="Who can apply?">
              <BulletList items={loan.whoCanApply} />
            </Block>
            <Block title="Common use cases">
              <BulletList items={loan.uses} />
            </Block>
            <Block title="Basic eligibility requirements">
              <BulletList items={loan.eligibility} />
              <p className="mt-4 text-sm text-muted-foreground">{LOAN_NOTE}</p>
            </Block>
            <Block title="Documents commonly required">
              <BulletList items={loan.documents} />
            </Block>
            <Block title="Key benefits and considerations">
              <BulletList items={loan.considerations} />
            </Block>
            <Block title="Important approval factors">
              <BulletList items={loan.approvalFactors} />
            </Block>
            <Block title="Repayment considerations">
              <BulletList items={loan.repayment} />
            </Block>
            <Block title="How we assist, step by step">
              <ol className="list-decimal space-y-2 pl-5">
                {ASSIST_STEPS.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
            </Block>
            <div>
              <h2 className="mb-4 text-2xl font-semibold text-primary">Frequently asked questions</h2>
              <FaqList items={loan.faqs} />
            </div>
            <DisclaimerNote />
          </div>
          <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            <div id="enquire" className="scroll-mt-24">
              <EnquiryForm defaultLoanType={loanType} sourcePage={`loan-${loan.slug}`} title={`Enquire about ${loan.name}`} />
            </div>
            <div className="rounded-2xl border border-border bg-secondary p-6">
              <h2 className="font-sans text-lg font-semibold text-primary">Related financial tools</h2>
              <ul className="mt-3 space-y-2 font-medium">
                <li><Link to="/emi-calculator" className="text-primary hover:underline">EMI Calculator →</Link></li>
                <li><Link to="/loan-eligibility" className="text-primary hover:underline">Loan Eligibility Estimator →</Link></li>
                <li><Link to="/credit-score" className="text-primary hover:underline">Credit Score Assistance →</Link></li>
              </ul>
            </div>
          </aside>
        </div>
      </Section>
    </SiteLayout>
  );
}

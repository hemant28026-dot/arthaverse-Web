import { createFileRoute } from "@tanstack/react-router";
import { ExternalLink } from "lucide-react";
import { CtaBand, DisclaimerNote, PageHero, Section, SectionHeading } from "@/components/site/blocks";
import { LoanCard } from "@/components/site/LoanCard";
import { SiteLayout } from "@/components/site/SiteLayout";
import { LOANS } from "@/lib/loans";
import { listLenders } from "@/lib/public.functions";
import { seo } from "@/lib/site";

export const Route = createFileRoute("/loan-services/")({
  head: () => ({
    meta: seo("Loan Services", "Home, personal, business, education, car and working capital loans, loan against property and balance transfer: read how each works and enquire for assistance."),
  }),
  loader: () => listLenders(),
  component: LoanServices,
});

function LoanServices() {
  const lenders = Route.useLoaderData();
  return (
    <SiteLayout>
      <PageHero
        eyebrow="Loan services"
        title="Loan categories we assist with"
        intro="Read what each loan is for, who can usually apply and which documents lenders commonly ask for. Then send an enquiry and we will guide you."
      />
      <Section>
        <div className="grid auto-rows-fr grid-cols-1 gap-3 min-[360px]:grid-cols-2 sm:gap-5 lg:grid-cols-4 lg:gap-6">
          {LOANS.map((l) => (
            <LoanCard key={l.slug} loan={l} />
          ))}
        </div>
        <div className="mt-10">
          <DisclaimerNote />
        </div>
      </Section>
      <Section tone="soft">
        <SectionHeading eyebrow="Banks and NBFCs" title="Lending institutions" intro="Loans are provided by banks and NBFCs, not by Arthaverse." />
        {lenders.length === 0 ? (
          <p className="max-w-3xl rounded-xl border border-border bg-card p-6">
            Arthaverse works with relevant lending institutions depending on the loan category and the customer's profile. We
            list an institution here only after the relationship has been verified, so that you are never shown a name or
            logo that is not genuine.
          </p>
        ) : (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {lenders.map((l) => (
              <li key={l.id} className="rounded-xl border border-border bg-card p-6">
                <p className="text-sm font-semibold text-warning">{l.lender_type}</p>
                <h3 className="mt-1 text-xl font-semibold text-primary">{l.name}</h3>
                {l.description && <p className="mt-2 text-[0.95rem] text-muted-foreground">{l.description}</p>}
                {l.website && (
                  <a href={l.website} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1 font-semibold text-primary hover:underline">
                    Official website <ExternalLink className="size-4" aria-hidden />
                  </a>
                )}
              </li>
            ))}
          </ul>
        )}
      </Section>
      <CtaBand />
    </SiteLayout>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { CtaBand, FaqList, PageHero, Section } from "@/components/site/blocks";
import { SiteLayout } from "@/components/site/SiteLayout";
import { FAQS } from "@/lib/faqs";
import { seo } from "@/lib/site";

export const Route = createFileRoute("/faq")({
  head: () => ({
    meta: seo("Frequently Asked Questions", "Answers to common questions about Arthaverse Financial Services, Direct Selling Agents, the loan assistance process and enquiries."),
  }),
  component: () => (
    <SiteLayout>
      <PageHero eyebrow="FAQs" title="Frequently asked questions" intro="Straight answers about who we are, what we do and what only the lender can decide." />
      <Section>
        <div className="mx-auto max-w-3xl">
          <FaqList items={FAQS} />
        </div>
      </Section>
      <CtaBand title="Still have a question?" />
    </SiteLayout>
  ),
});

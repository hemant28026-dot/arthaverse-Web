import { createFileRoute } from "@tanstack/react-router";
import { BulletList, CtaBand, DisclaimerNote, PageHero, Section, SectionHeading } from "@/components/site/blocks";
import { SiteLayout } from "@/components/site/SiteLayout";
import { seo } from "@/lib/site";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: seo("About Us", "Who Arthaverse Financial Services is, what a Direct Selling Agent does, and how we assist customers with loan applications."),
  }),
  component: About,
});

function About() {
  return (
    <SiteLayout>
      <PageHero
        eyebrow="About us"
        title="Making loans easier to understand"
        intro="Arthaverse Financial Services is a Direct Selling Agent that helps customers in India explore loan options and move through the application process with clarity."
      />
      <Section>
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading title="Who we are" />
            <p>
              Arthaverse Financial Services works as a Direct Selling Agent (DSA) and loan-assistance service provider. We
              act as an intermediary between customers and banks or Non-Banking Financial Companies (NBFCs).
            </p>
            <p className="mt-4">
              We are not a lender. We do not sanction loans or decide interest rates. Our role is to help you understand
              what is available and to support you while a lender assesses your application.
            </p>
          </div>
          <div>
            <SectionHeading title="What we do" />
            <BulletList
              items={[
                "Explain loan categories and the factors lenders usually consider",
                "Help you understand which documents are commonly required",
                "Assist with preparing and submitting your application to a relevant lender",
                "Keep you informed about the progress of your application",
                "Offer calculators and educational content to support your decisions",
              ]}
            />
          </div>
        </div>
      </Section>
      <Section tone="soft">
        <div className="grid gap-8 md:grid-cols-2">
          <div className="rounded-2xl border border-border bg-card p-8">
            <h2 className="text-2xl font-semibold text-primary">Our mission</h2>
            <p className="mt-3">
              To make financial information easier to understand and to help every customer explore financing options that
              are appropriate for their situation.
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-8">
            <h2 className="text-2xl font-semibold text-primary">Our vision</h2>
            <p className="mt-3">
              To build a trusted, technology-enabled financial-services platform where customers can learn, enquire and
              follow their applications with confidence.
            </p>
          </div>
        </div>
      </Section>
      <Section>
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading title="Our approach" />
            <BulletList
              items={[
                "Transparency about our role and the lender's role",
                "Clear communication in simple language",
                "Customer-focused assistance based on your actual need",
                "Responsible information sharing, with no unsupported claims",
                "Convenient enquiry management, online and on your phone",
                "Ongoing support while your application is in progress",
              ]}
            />
          </div>
          <div>
            <SectionHeading title="Why customers contact us" />
            <p>
              Loan paperwork and lender requirements can feel complicated. Customers contact Arthaverse to have the options
              explained, to know what to prepare, and to have one point of contact for follow-up.
            </p>
            <p className="mt-4">
              We cannot promise approval, a particular amount or a particular rate. Those decisions belong to the lender. What
              we can offer is clear guidance and steady assistance.
            </p>
            <div className="mt-6">
              <DisclaimerNote />
            </div>
          </div>
        </div>
      </Section>
      <CtaBand />
    </SiteLayout>
  );
}

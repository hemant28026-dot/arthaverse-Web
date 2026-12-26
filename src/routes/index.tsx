import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BadgeCheck, Calculator, ClipboardList, FileText, Gauge, Handshake, LayoutGrid, MessagesSquare, Smartphone } from "lucide-react";
import hero from "@/assets/hero-sunrise.jpg.asset.json";
import { Button } from "@/components/ui/button";
import { ContactButtons, CtaBand, DisclaimerNote, FaqList, Section, SectionHeading } from "@/components/site/blocks";
import { EmiCalculator } from "@/components/site/EmiCalculator";
import { LoanCard } from "@/components/site/LoanCard";
import { SiteLayout } from "@/components/site/SiteLayout";
import { FAQS } from "@/lib/faqs";
import { LOANS } from "@/lib/loans";
import { listPosts } from "@/lib/public.functions";
import { TAGLINE, formatDate, seo } from "@/lib/site";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: seo(
      "Loan Assistance and Financial Guidance in India",
      "Explore home, personal, business and other loan options, calculate your EMI and get step-by-step assistance from Arthaverse Financial Services, a Direct Selling Agent.",
    ),
  }),
  loader: () => listPosts({ data: { limit: 3, page: 1 } }),
  component: Index,
});

const WHY = [
  { icon: Handshake, title: "Customer-focused assistance", text: "We listen to your need first and guide you towards relevant loan categories." },
  { icon: FileText, title: "Clear loan information", text: "Plain-language explanations of eligibility factors, documents and costs to consider." },
  { icon: ClipboardList, title: "Support during application", text: "Help with paperwork and coordination while your application is with the lender." },
  { icon: LayoutGrid, title: "Multiple loan categories", text: "Eight loan categories in one place, from home loans to balance transfers." },
  { icon: MessagesSquare, title: "Transparent communication", text: "We tell you clearly what we do, what the lender decides, and what we cannot promise." },
  { icon: Smartphone, title: "Convenient enquiry process", text: "A short form you can complete from your phone in a couple of minutes." },
  { icon: Gauge, title: "Application progress updates", text: "Sign in to your dashboard to follow each stage of your application." },
  { icon: BadgeCheck, title: "Easy access to information", text: "Calculators, credit score guidance and a growing knowledge centre." },
];

const STEPS = [
  "Explore suitable loan categories.",
  "Submit an enquiry.",
  "Arthaverse reviews the basic requirements.",
  "A representative contacts you.",
  "Relevant documents are requested, when necessary.",
  "The application is supported and submitted to an appropriate lender, where applicable.",
  "The lender evaluates the application.",
  "You receive progress updates.",
  "The lender communicates the final decision and disbursement process.",
];

function Index() {
  const { posts } = Route.useLoaderData();
  return (
    <SiteLayout>
      <section className="relative overflow-hidden bg-primary text-primary-foreground">
        <div className="container-page grid items-center gap-10 py-14 md:py-20 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rise-in">
            <p className="text-sm font-semibold tracking-[0.2em] text-gold uppercase">Direct Selling Agent · Loan Assistance</p>
            <h1 className="mt-4 text-4xl font-semibold sm:text-5xl lg:text-6xl">{TAGLINE}</h1>
            <p className="mt-6 max-w-xl text-lg text-primary-foreground/85">
              Arthaverse Financial Services helps you explore loan options, understand financial products in simple terms and
              get assistance at every step of the loan application process with banks and NBFCs.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild variant="gold" size="xl">
                <Link to="/loan-services">
                  Explore Loan Options <ArrowRight aria-hidden />
                </Link>
              </Button>
              <Button asChild variant="onDark" size="xl">
                <Link to="/emi-calculator">Calculate EMI</Link>
              </Button>
              <Button asChild variant="onDark" size="xl">
                <Link to="/loan-eligibility">Check Loan Eligibility</Link>
              </Button>
            </div>
            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[0.95rem] font-medium">
              <Link to="/credit-score" className="text-gold underline-offset-4 hover:underline">
                Check Credit Score Information →
              </Link>
              <Link to="/contact" className="text-gold underline-offset-4 hover:underline">
                Contact Us →
              </Link>
            </div>
            <p className="mt-8 max-w-xl border-l-2 border-gold pl-4 text-sm text-primary-foreground/70">
              Arthaverse is not a bank or NBFC. Approval and disbursement are decided only by the lender.
            </p>
          </div>
          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div aria-hidden className="absolute -top-4 -right-4 h-full w-full rounded-[2rem] border border-gold/50" />
            <img
              src={hero.url}
              alt="A stone path winding over hills towards a golden sunrise"
              width={960}
              height={1200}
              fetchPriority="high"
              className="relative aspect-[4/5] max-h-[34rem] w-full rounded-[2rem] object-cover"
            />
          </div>
        </div>
      </section>

      <Section>
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="Who we are" title="A guide between you and the lender" />
            <p>
              Arthaverse Financial Services is a <strong>Direct Selling Agent (DSA)</strong>. A DSA connects people who need
              a loan with banks and Non-Banking Financial Companies (NBFCs), and helps them through the application.
            </p>
            <p className="mt-4">
              We explain the loan categories available, tell you which documents are usually needed, and coordinate your
              application with a relevant lender. For many customers, having someone to explain the process and handle the
              follow-up saves time and avoids confusion.
            </p>
            <Button asChild variant="link" className="mt-4 h-auto p-0 text-base">
              <Link to="/about">
                More about Arthaverse <ArrowRight aria-hidden />
              </Link>
            </Button>
          </div>
          <div className="space-y-4">
            <DisclaimerNote />
            <div className="rounded-xl border border-border bg-card p-5">
              <h3 className="font-sans text-lg font-semibold text-primary">How you can start</h3>
              <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-[0.95rem]">
                <li>Read about the loan category that fits your need.</li>
                <li>Try the EMI calculator to see what the instalment could look like.</li>
                <li>Send a short enquiry and our team will contact you.</li>
              </ol>
            </div>
          </div>
        </div>
      </Section>

      <Section tone="soft">
        <SectionHeading eyebrow="Loan services" title="Popular loan categories" intro="Choose a category to read what it is, who can apply, the documents usually needed and how we assist." />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {LOANS.map((l) => (
            <LoanCard key={l.slug} loan={l} />
          ))}
        </div>
      </Section>

      <Section>
        <SectionHeading eyebrow="Why Arthaverse" title="Why choose Arthaverse?" />
        <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {WHY.map((w) => (
            <div key={w.title}>
              <w.icon className="size-8 text-warning" aria-hidden />
              <h3 className="mt-3 font-sans text-lg font-semibold text-primary">{w.title}</h3>
              <p className="mt-1.5 text-[0.95rem] text-muted-foreground">{w.text}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section tone="soft">
        <SectionHeading eyebrow="The process" title="How the loan assistance process works" intro="Approval and disbursement depend entirely on the lender. Here is what happens along the way." />
        <ol className="grid gap-5 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s} className="flex gap-4 rounded-xl border border-border bg-card p-5">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary font-display text-lg font-semibold text-gold">
                {i + 1}
              </span>
              <span className="pt-1.5">{s}</span>
            </li>
          ))}
        </ol>
      </Section>

      <Section>
        <SectionHeading eyebrow="Financial tools" title="Plan before you apply" intro="Move the sliders to see an estimated EMI straight away." />
        <EmiCalculator compact />
        <div className="mt-8 grid gap-5 sm:grid-cols-3">
          {(
            [
              { to: "/emi-calculator", title: "EMI Calculator", text: "Full calculator with principal and interest breakup." },
              { to: "/loan-eligibility", title: "Loan Eligibility Estimator", text: "An indicative idea of what your income may support." },
              { to: "/credit-score", title: "Credit Score Education", text: "What a CIBIL score is and how to look after it." },
            ] as const
          ).map((t) => (
            <Link key={t.to} to={t.to} className="group rounded-xl border border-border bg-card p-5 transition-colors hover:border-gold">
              <Calculator className="size-6 text-warning" aria-hidden />
              <h3 className="mt-3 font-sans text-lg font-semibold text-primary">{t.title}</h3>
              <p className="mt-1 text-[0.95rem] text-muted-foreground">{t.text}</p>
              <span className="mt-3 inline-flex items-center gap-1 font-semibold text-primary group-hover:underline">
                Open tool <ArrowRight className="size-4" aria-hidden />
              </span>
            </Link>
          ))}
        </div>
      </Section>

      <Section tone="soft">
        <SectionHeading eyebrow="Knowledge centre" title="Latest financial news and updates" />
        {posts.length === 0 ? (
          <div className="rounded-xl border border-dashed border-input bg-card p-8 text-center">
            <p className="font-semibold text-primary">Articles are on their way.</p>
            <p className="mt-2 text-muted-foreground">
              Our team publishes only verified information with its source and date. New articles will appear here as soon as
              they are published.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-3">
            {posts.map((p) => (
              <article key={p.id} className="flex flex-col rounded-xl border border-border bg-card p-6">
                <p className="text-sm font-semibold text-warning">{p.category}</p>
                <h3 className="mt-2 text-xl font-semibold text-primary">{p.title}</h3>
                <p className="mt-2 text-[0.95rem] text-muted-foreground">{p.excerpt}</p>
                <p className="mt-3 text-sm text-muted-foreground">
                  {formatDate(p.published_at)} · {p.source_name ?? p.author ?? "Arthaverse"}
                </p>
                <Link to="/financial-knowledge/$slug" params={{ slug: p.slug }} className="mt-4 font-semibold text-primary hover:underline">
                  Read More →
                </Link>
              </article>
            ))}
          </div>
        )}
        <Button asChild variant="outline" size="lg" className="mt-8">
          <Link to="/financial-knowledge">Visit the Knowledge Centre</Link>
        </Button>
      </Section>

      <Section>
        <SectionHeading eyebrow="FAQs" title="Frequently asked questions" />
        <FaqList items={FAQS.slice(0, 6)} />
        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild variant="outline" size="lg">
            <Link to="/faq">See all questions</Link>
          </Button>
          <ContactButtons />
        </div>
      </Section>

      <CtaBand />
    </SiteLayout>
  );
}

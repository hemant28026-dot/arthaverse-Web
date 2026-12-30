import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ExternalLink } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { CtaBand, DisclaimerNote, PageHero, Section } from "@/components/site/blocks";
import { SiteLayout } from "@/components/site/SiteLayout";
import { listSchemes } from "@/lib/public.functions";
import { formatDate, seo } from "@/lib/site";

export const Route = createFileRoute("/government-schemes")({
  loader: () => listSchemes(),
  head: () => ({
    meta: seo("Government Schemes and Financial Offers", "Verified government financial schemes and loan-related programmes, each with eligibility, documents, status and a link to the official source."),
  }),
  errorComponent: () => (
    <SiteLayout><Section><p className="font-semibold">Schemes could not be loaded. Please refresh the page.</p></Section></SiteLayout>
  ),
  notFoundComponent: () => (
    <SiteLayout><Section><p className="font-semibold">Page not found.</p></Section></SiteLayout>
  ),
  component: Schemes,
});

const STATUS: Record<string, string> = { active: "Active", expired: "Expired", discontinued: "Discontinued" };

function Schemes() {
  const { schemes, error } = Route.useLoaderData();
  const [category, setCategory] = useState("All");
  const categories = ["All", ...new Set(schemes.map((scheme) => scheme.category))];
  const visibleSchemes = category === "All" ? schemes : schemes.filter((scheme) => scheme.category === category);
  return (
    <SiteLayout>
      <PageHero eyebrow="Government schemes" title="Government schemes and financial offers" intro="Schemes are listed only with their official source and the date we last checked them. Not every applicant qualifies, and acceptance is decided by the scheme authority or lender." />
      <Section>
        {!error && schemes.length > 0 && (
          <div className="mb-7 -mx-1 flex gap-2 overflow-x-auto overscroll-x-contain px-1 pb-2 [scrollbar-width:thin]" aria-label="Filter schemes by category">
            {categories.map((item) => (
              <button key={item} type="button" aria-pressed={category === item} onClick={() => setCategory(item)} className={`min-h-11 shrink-0 rounded-full border px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${category === item ? "border-primary bg-primary text-primary-foreground" : "border-input bg-card text-foreground hover:border-gold"}`}>
                {item}
              </button>
            ))}
          </div>
        )}
        {error ? (
          <p role="alert" className="font-semibold text-destructive">Schemes could not be loaded right now. Please try again shortly.</p>
        ) : schemes.length === 0 ? (
          <div className="rounded-xl border border-dashed border-input bg-card p-10 text-center">
            <p className="text-xl font-semibold text-primary">No schemes have been published yet.</p>
            <p className="mt-2 text-muted-foreground">Our team adds a scheme only after checking it against the official source. Please check back soon, or send an enquiry and we will guide you.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {visibleSchemes.map((s) => {
              const parts = [
                ["Detailed explanation", s.details],
                ["Eligibility criteria", s.eligibility],
                ["Potential benefits", s.benefits],
                ["Required documents", s.documents],
                ["Application procedure", s.how_to_apply],
                ["Applicable conditions", s.conditions],
              ].filter((x): x is [string, string] => Boolean(x[1]));
              return (
                <article key={s.id} className="rounded-2xl border border-border bg-card p-4 sm:p-6 md:p-8">
                  <div className="flex flex-wrap items-center gap-3">
                    <Badge variant="secondary">{s.category}</Badge>
                    <Badge variant={s.scheme_status === "active" ? "default" : "destructive"}>Status: {STATUS[s.scheme_status] ?? s.scheme_status}</Badge>
                  </div>
                  <h2 className="mt-3 text-2xl font-semibold text-primary">{s.name}</h2>
                  <p className="mt-2">{s.summary}</p>
                  {parts.length > 0 && (
                    <Accordion type="multiple" className="mt-4">
                      {parts.map(([label, text]) => (
                        <AccordionItem key={label} value={label}>
                          <AccordionTrigger className="text-left text-base font-semibold">{label}</AccordionTrigger>
                          <AccordionContent className="text-base whitespace-pre-line text-muted-foreground">{text}</AccordionContent>
                        </AccordionItem>
                      ))}
                    </Accordion>
                  )}
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
                    <p>Published {formatDate(s.published_at)} · Last updated {formatDate(s.updated_at)}</p>
                    <a href={s.source_url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1 text-base font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold">
                      Official source{s.source_name ? `: ${s.source_name}` : ""} <ExternalLink className="size-4" aria-hidden />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        )}
        <div className="mt-10"><DisclaimerNote>Scheme details can change. Always confirm on the official source before applying. Arthaverse does not decide scheme eligibility or acceptance.</DisclaimerNote></div>
      </Section>
      <CtaBand title="Need help understanding a scheme?" />
    </SiteLayout>
  );
}

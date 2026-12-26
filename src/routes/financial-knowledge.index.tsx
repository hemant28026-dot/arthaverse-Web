import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHero, Section } from "@/components/site/blocks";
import { SiteLayout } from "@/components/site/SiteLayout";
import { listPosts } from "@/lib/public.functions";
import { BLOG_CATEGORIES, formatDate, seo } from "@/lib/site";

const PER_PAGE = 9;

export const Route = createFileRoute("/financial-knowledge/")({
  validateSearch: (s: Record<string, unknown>): { q?: string; category?: string; page?: number } => {
    const q = s["q"];
    const category = s["category"];
    const page = Number(s["page"]);
    return {
      ...(typeof q === "string" && q ? { q: q.slice(0, 80) } : {}),
      ...(typeof category === "string" && category ? { category: category.slice(0, 60) } : {}),
      ...(Number.isInteger(page) && page > 1 ? { page } : {}),
    };
  },
  loaderDeps: ({ search }) => ({ q: search.q, category: search.category, page: search.page }),
  loader: ({ deps }) =>
    listPosts({
      data: {
        page: Math.min(deps.page ?? 1, 500),
        limit: PER_PAGE,
        ...(deps.q ? { q: deps.q } : {}),
        ...(deps.category ? { category: deps.category } : {}),
      },
    }),
  head: () => ({
    meta: seo("Financial Knowledge Centre", "Articles on loans, credit scores, banking updates, government schemes and personal finance from Arthaverse Financial Services."),
  }),
  errorComponent: () => (
    <SiteLayout>
      <Section><p className="font-semibold">Articles could not be loaded. Please refresh the page.</p></Section>
    </SiteLayout>
  ),
  notFoundComponent: () => (
    <SiteLayout>
      <Section><p className="font-semibold">Page not found.</p></Section>
    </SiteLayout>
  ),
  component: Knowledge,
});

function Knowledge() {
  const { posts, total, error } = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [q, setQ] = useState(search.q ?? "");
  const page = search.page ?? 1;
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    void navigate({ to: ".", search: { ...(q.trim() ? { q: q.trim() } : {}), ...(search.category ? { category: search.category } : {}) } });
  };
  const chip = (active: boolean) =>
    `rounded-full border px-4 py-2 text-sm font-medium transition-colors ${active ? "border-primary bg-primary text-primary-foreground" : "border-input bg-card hover:border-gold"}`;
  return (
    <SiteLayout>
      <PageHero eyebrow="Knowledge centre" title="Financial knowledge, explained simply" intro="Educational articles and verified updates on loans, credit, banking and government schemes. Every item shows its date and source." />
      <Section>
        <form onSubmit={onSearch} role="search" className="flex max-w-xl gap-2">
          <label htmlFor="kb-search" className="sr-only">Search articles</label>
          <Input id="kb-search" className="h-12 bg-card text-base" placeholder="Search articles by title" value={q} onChange={(e) => setQ(e.target.value)} />
          <Button type="submit" size="xl"><Search aria-hidden /> Search</Button>
        </form>
        <div className="mt-6 flex flex-wrap gap-2" aria-label="Filter by category">
          <Link to="." search={search.q ? { q: search.q } : {}} className={chip(!search.category)}>All</Link>
          {BLOG_CATEGORIES.map((c) => (
            <Link key={c} to="." search={{ category: c, ...(search.q ? { q: search.q } : {}) }} className={chip(search.category === c)}>
              {c}
            </Link>
          ))}
        </div>
        <div className="mt-10">
          {error ? (
            <p role="alert" className="font-semibold text-destructive">Articles could not be loaded right now. Please try again shortly.</p>
          ) : posts.length === 0 ? (
            <div className="rounded-xl border border-dashed border-input bg-card p-10 text-center">
              <p className="text-xl font-semibold text-primary">{search.q || search.category ? "No articles match your search." : "No articles have been published yet."}</p>
              <p className="mt-2 text-muted-foreground">We publish only verified information with its source and date. Please check back soon.</p>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {posts.map((p) => (
                <article key={p.id} className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card">
                  {p.image_url && <img src={p.image_url} alt="" loading="lazy" className="aspect-[16/9] w-full object-cover" />}
                  <div className="flex flex-1 flex-col p-6">
                    <p className="text-sm font-semibold text-warning">{p.category}</p>
                    <h2 className="mt-2 text-xl font-semibold text-primary">{p.title}</h2>
                    <p className="mt-2 text-[0.95rem] text-muted-foreground">{p.excerpt}</p>
                    <p className="mt-3 text-sm text-muted-foreground">{formatDate(p.published_at)} · {p.source_name ?? p.author ?? "Arthaverse"}</p>
                    <Link to="/financial-knowledge/$slug" params={{ slug: p.slug }} className="mt-auto pt-4 font-semibold text-primary hover:underline">Read More →</Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
        {pages > 1 && (
          <nav aria-label="Pages" className="mt-10 flex items-center justify-center gap-4">
            <Button asChild variant="outline" size="lg" disabled={page <= 1}>
              <Link to="." search={(prev) => ({ ...prev, page: page - 1 })} disabled={page <= 1}>Previous</Link>
            </Button>
            <span>Page {page} of {pages}</span>
            <Button asChild variant="outline" size="lg">
              <Link to="." search={(prev) => ({ ...prev, page: page + 1 })} disabled={page >= pages}>Next</Link>
            </Button>
          </nav>
        )}
      </Section>
    </SiteLayout>
  );
}

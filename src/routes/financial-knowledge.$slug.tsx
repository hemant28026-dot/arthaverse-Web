import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CtaBand, DisclaimerNote, Section } from "@/components/site/blocks";
import { SiteLayout } from "@/components/site/SiteLayout";
import { getPost } from "@/lib/public.functions";
import { formatDate, seo } from "@/lib/site";

const Missing = () => (
  <SiteLayout>
    <Section>
      <h1 className="text-3xl font-semibold text-primary">Article not found</h1>
      <p className="mt-2">It may have been unpublished or moved.</p>
      <Button asChild className="mt-6" size="lg"><Link to="/financial-knowledge">Back to the Knowledge Centre</Link></Button>
    </Section>
  </SiteLayout>
);

export const Route = createFileRoute("/financial-knowledge/$slug")({
  loader: async ({ params }) => {
    const post = await getPost({ data: { slug: params.slug } });
    if (!post) throw notFound();
    return post;
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          ...seo(loaderData.title, loaderData.excerpt || loaderData.title),
          ...(loaderData.image_url?.startsWith("https://")
            ? [{ property: "og:image", content: loaderData.image_url }, { name: "twitter:image", content: loaderData.image_url }]
            : []),
        ]
      : [{ title: "Article | Arthaverse Financial Services" }, { name: "robots", content: "noindex" }],
  }),
  notFoundComponent: Missing,
  errorComponent: Missing,
  component: Article,
});

function Article() {
  const p = Route.useLoaderData();
  const blocks = p.content.split(/\n\s*\n/).map((block) => block.trim()).filter(Boolean);
  const sourcePublishedAt = "source_published_at" in p && typeof p.source_published_at === "string" ? p.source_published_at : null;
  return (
    <SiteLayout>
      <article>
        <Section>
          <div className="mx-auto max-w-3xl">
            <Link to="/financial-knowledge" className="font-semibold text-primary hover:underline">← Knowledge Centre</Link>
            <p className="mt-6 text-sm font-semibold tracking-widest text-warning uppercase">{p.category}</p>
            <h1 className="mt-2 text-4xl font-semibold text-primary md:text-5xl">{p.title}</h1>
            <p className="mt-4 text-muted-foreground">
              By {p.author ?? "Arthaverse Financial Services"} · Published {formatDate(p.published_at)} · Last updated {formatDate(p.updated_at)}
            </p>
            {sourcePublishedAt && <p className="mt-2 text-sm text-muted-foreground">Original official notice published {formatDate(sourcePublishedAt)}.</p>}
            {p.image_url && <img src={p.image_url} alt="" className="mt-8 aspect-[16/9] w-full rounded-2xl object-cover" />}
            <div className="mt-8 space-y-5 text-base leading-relaxed text-foreground sm:text-lg">
              {blocks.map((block, i) => {
                if (block.startsWith("## ")) return <h2 key={i} className="pt-3 text-2xl font-semibold text-primary">{block.slice(3)}</h2>;
                const lines = block.split("\n").map((line) => line.trim()).filter(Boolean);
                if (lines.length > 0 && lines.every((line) => line.startsWith("- "))) {
                  return <ul key={i} className="list-disc space-y-2 rounded-2xl border border-[#d8c58f]/70 bg-[#fbf7ed] p-5 pl-10">{lines.map((line) => <li key={line}>{line.slice(2)}</li>)}</ul>;
                }
                return <p key={i} className="whitespace-pre-line">{block}</p>;
              })}
            </div>
            {p.source_url && (
              <p className="mt-8 rounded-xl bg-secondary p-4">
                Source:{" "}
                <a href={p.source_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-primary hover:underline">
                  {p.source_name ?? "Original publisher"} <ExternalLink className="size-4" aria-hidden />
                </a>
              </p>
            )}
            <div className="mt-8"><DisclaimerNote>This article is for general information and is not financial advice.</DisclaimerNote></div>
          </div>
        </Section>
      </article>
      <CtaBand />
    </SiteLayout>
  );
}

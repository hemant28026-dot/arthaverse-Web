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
            {p.image_url && <img src={p.image_url} alt="" className="mt-8 aspect-[16/9] w-full rounded-2xl object-cover" />}
            <div className="mt-8 space-y-5 text-lg">
              {p.content.split(/\n{2,}/).map((para, i) => (
                <p key={i} className="whitespace-pre-line">{para}</p>
              ))}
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

import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { publicClient } from "./public.server";
import { KNOWLEDGE_ARTICLES } from "./knowledgeArticles";

export interface SiteSettings {
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  address: string | null;
  working_hours: string | null;
  representative: string | null;
  map_url: string | null;
}

const EMPTY: SiteSettings = {
  phone: null,
  whatsapp: null,
  email: null,
  address: null,
  working_hours: null,
  representative: null,
  map_url: null,
};

export const getSiteSettings = createServerFn({ method: "GET" }).handler(async (): Promise<SiteSettings> => {
  const { data, error } = await publicClient()
    .from("business_settings")
    .select("phone, whatsapp, email, address, working_hours, representative, map_url")
    .eq("id", 1)
    .maybeSingle();
  if (error) console.error("settings read failed", error.message);
  return data ?? EMPTY;
});

const PAGE = 9;

export const listPosts = createServerFn({ method: "GET" })
  .inputValidator((d) =>
    z
      .object({
        category: z.string().max(60).optional(),
        q: z.string().max(80).optional(),
        page: z.number().int().min(1).max(500).default(1),
        limit: z.number().int().min(1).max(1000).default(PAGE),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    let query = publicClient()
      .from("blog_posts")
      .select("id, slug, title, category, excerpt, author, source_name, image_url, published_at", { count: "exact" })
      .eq("is_published", true)
      .order("published_at", { ascending: false, nullsFirst: false })
      .order("id");
    if (data.category) query = query.eq("category", data.category);
    if (data.q) query = query.ilike("title", `%${data.q.replace(/[%_,()]/g, " ")}%`);
    const { data: rows, error } = await query.limit(500);
    if (error) {
      console.error("posts read failed", error.message);
    }
    const localPosts = KNOWLEDGE_ARTICLES.filter((post) => {
      const matchesCategory = !data.category || post.category === data.category;
      const term = data.q?.trim().toLocaleLowerCase();
      const matchesQuery = !term || `${post.title} ${post.excerpt}`.toLocaleLowerCase().includes(term);
      return matchesCategory && matchesQuery;
    });
    const merged = new Map<string, (typeof KNOWLEDGE_ARTICLES)[number] | NonNullable<typeof rows>[number]>();
    for (const post of localPosts) merged.set(post.slug, post);
    for (const post of rows ?? []) merged.set(post.slug, post);
    const posts = [...merged.values()].sort((a, b) => (b.published_at ?? "").localeCompare(a.published_at ?? ""));
    const from = (data.page - 1) * data.limit;
    return { posts: posts.slice(from, from + data.limit), total: posts.length, error: false as boolean };
  });

export const getPost = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ slug: z.string().min(1).max(160) }).parse(d))
  .handler(async ({ data }) => {
    const local = KNOWLEDGE_ARTICLES.find((post) => post.slug === data.slug);
    if (local) return local;
    const { data: post } = await publicClient()
      .from("blog_posts")
      .select("id, slug, title, category, excerpt, content, author, source_name, source_url, image_url, published_at, updated_at")
      .eq("is_published", true)
      .eq("slug", data.slug)
      .maybeSingle();
    return post;
  });

export const listSchemes = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await publicClient()
    .from("government_schemes")
    .select(
      "id, name, category, summary, details, eligibility, benefits, documents, how_to_apply, conditions, source_name, source_url, scheme_status, published_at, updated_at",
    )
    .eq("is_published", true)
    .order("updated_at", { ascending: false })
    .limit(200);
  if (error) console.error("schemes read failed", error.message);
  return { schemes: data ?? [], error: Boolean(error) };
});

export const listLenders = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await publicClient()
    .from("lender_partners")
    .select("id, name, lender_type, description, website")
    .eq("is_published", true)
    .order("name")
    .limit(200);
  if (error) console.error("lenders read failed", error.message);
  return data ?? [];
});

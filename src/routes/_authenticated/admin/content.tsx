import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { PageTitle, StateBox } from "@/components/admin/shared";
import { supabase } from "@/integrations/supabase/client";
import { BLOG_CATEGORIES, SCHEME_CATEGORIES, formatDate } from "@/lib/site";

export const Route = createFileRoute("/_authenticated/admin/content")({
  head: () => ({ meta: [{ title: "Website Content | Arthaverse Admin" }, { name: "description", content: "Manage articles, schemes and lenders." }] }),
  component: Content,
});

type Kind = "blog_posts" | "government_schemes" | "lender_partners";
interface Field {
  key: string;
  label: string;
  type?: "text" | "long" | "select" | "url";
  options?: readonly string[];
  required?: boolean;
  help?: string;
}

const CONFIG: Record<Kind, { title: string; singular: string; nameKey: string; fields: Field[]; note: string }> = {
  blog_posts: {
    title: "Articles",
    singular: "article",
    nameKey: "title",
    note: "Publish only verified information. Do not copy full articles from other publishers; summarise and link to the source.",
    fields: [
      { key: "title", label: "Title", required: true },
      { key: "category", label: "Category", type: "select", options: BLOG_CATEGORIES, required: true },
      { key: "excerpt", label: "Short description", type: "long", required: true },
      { key: "content", label: "Article content", type: "long", required: true, help: "Leave a blank line between paragraphs." },
      { key: "author", label: "Author or publisher" },
      { key: "source_name", label: "Source name (if based on an external source)" },
      { key: "source_url", label: "Source link", type: "url" },
      { key: "image_url", label: "Featured image link", type: "url" },
    ],
  },
  government_schemes: {
    title: "Government Schemes",
    singular: "scheme",
    nameKey: "name",
    note: "Add a scheme only after checking the official source. The official link is required.",
    fields: [
      { key: "name", label: "Scheme or offer name", required: true },
      { key: "category", label: "Category", type: "select", options: SCHEME_CATEGORIES, required: true },
      { key: "scheme_status", label: "Current status", type: "select", options: ["active", "expired", "discontinued"], required: true },
      { key: "summary", label: "Short description", type: "long", required: true },
      { key: "details", label: "Detailed explanation", type: "long" },
      { key: "eligibility", label: "Eligibility criteria", type: "long" },
      { key: "benefits", label: "Potential benefits", type: "long" },
      { key: "documents", label: "Required documents", type: "long" },
      { key: "how_to_apply", label: "Application procedure", type: "long" },
      { key: "conditions", label: "Applicable conditions", type: "long" },
      { key: "source_name", label: "Official source name" },
      { key: "source_url", label: "Official source link", type: "url", required: true },
    ],
  },
  lender_partners: {
    title: "Banks and NBFCs",
    singular: "lender",
    nameKey: "name",
    note: "List only verified partnerships. Only an owner or administrator can change this list.",
    fields: [
      { key: "name", label: "Institution name", required: true },
      { key: "lender_type", label: "Type", type: "select", options: ["Bank", "NBFC", "Housing Finance Company"], required: true },
      { key: "description", label: "Short introduction", type: "long" },
      { key: "website", label: "Official website", type: "url" },
    ],
  },
};

type Row = Record<string, string | boolean | null> & { id: string; is_published: boolean; updated_at: string };

const slugify = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 90) || "article";

function Manager({ kind }: { kind: Kind }) {
  const cfg = CONFIG[kind];
  const qc = useQueryClient();
  const [editing, setEditing] = useState<Row | "new" | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [publish, setPublish] = useState(false);

  const list = useQuery({
    queryKey: ["admin", "content", kind],
    queryFn: async () => {
      const r = await supabase.from(kind).select("*").order("updated_at", { ascending: false }).limit(300);
      if (r.error) throw new Error(r.error.message);
      return r.data as unknown as Row[];
    },
  });

  const openEditor = (row: Row | "new") => {
    const initial: Record<string, string> = {};
    for (const f of cfg.fields) {
      const v = row === "new" ? null : row[f.key];
      initial[f.key] = typeof v === "string" ? v : f.type === "select" ? (f.options?.[0] ?? "") : "";
    }
    setForm(initial);
    setPublish(row === "new" ? false : row.is_published);
    setEditing(row);
  };

  const save = useMutation({
    mutationFn: async () => {
      const values: Record<string, string | boolean | null> = {};
      for (const f of cfg.fields) {
        const v = (form[f.key] ?? "").trim();
        if (f.required && !v) throw new Error(`${f.label} is required.`);
        if (f.type === "url" && v && !/^https:\/\/\S+$/.test(v)) throw new Error(`${f.label} must start with https://`);
        values[f.key] = v || (f.required ? "" : null);
      }
      values["is_published"] = publish;
      const existing = editing !== "new" && editing ? editing : null;
      if (kind !== "lender_partners" && publish && !existing?.["published_at"]) values["published_at"] = new Date().toISOString();
      if (kind === "blog_posts" && !existing) values["slug"] = `${slugify(String(values["title"]))}-${Date.now().toString(36)}`;
      const table = supabase.from(kind);
      const r = existing ? await table.update(values as never).eq("id", existing.id) : await table.insert(values as never);
      if (r.error) throw new Error(r.error.code === "42501" ? "You do not have permission to change this." : "This could not be saved. Please check the details and try again.");
    },
    onSuccess: () => { toast.success("Saved"); setEditing(null); void qc.invalidateQueries({ queryKey: ["admin", "content", kind] }); },
    onError: (e) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const r = await supabase.from(kind).delete().eq("id", id).select("id");
      if (r.error || r.data.length === 0) throw new Error("Only an owner or administrator can delete this.");
    },
    onSuccess: () => { toast.success("Deleted"); setEditing(null); void qc.invalidateQueries({ queryKey: ["admin", "content", kind] }); },
    onError: (e) => toast.error(e.message),
  });

  const rows = list.data ?? [];
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-2xl text-sm text-muted-foreground">{cfg.note}</p>
        <Button variant="gold" onClick={() => openEditor("new")}><Plus aria-hidden /> Add {cfg.singular}</Button>
      </div>
      <StateBox loading={list.isLoading} error={list.isError} empty={list.data && rows.length === 0 ? `No ${cfg.title.toLowerCase()} yet.` : false} onRetry={() => void list.refetch()} />
      <ul className="space-y-3">
        {rows.map((r) => (
          <li key={r.id}>
            <button type="button" onClick={() => openEditor(r)} className="flex w-full flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4 text-left hover:border-gold">
              <span><span className="block font-semibold text-primary">{String(r[cfg.nameKey] ?? "")}</span><span className="text-sm text-muted-foreground">Updated {formatDate(r.updated_at)}</span></span>
              <Badge variant={r.is_published ? "default" : "secondary"}>{r.is_published ? "Published" : "Draft"}</Badge>
            </button>
          </li>
        ))}
      </ul>
      <Dialog open={editing !== null} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl text-primary">{editing === "new" ? `Add ${cfg.singular}` : `Edit ${cfg.singular}`}</DialogTitle>
            <DialogDescription>Drafts are visible only to the team. Published items appear on the website.</DialogDescription>
          </DialogHeader>
          <form className="space-y-4" onSubmit={(e: FormEvent) => { e.preventDefault(); save.mutate(); }}>
            {cfg.fields.map((f) => {
              const id = `${kind}-${f.key}`;
              const value = form[f.key] ?? "";
              const onChange = (v: string) => setForm((s) => ({ ...s, [f.key]: v }));
              return (
                <div key={f.key}>
                  <Label htmlFor={id}>{f.label}{f.required && <span className="text-destructive"> *</span>}</Label>
                  {f.type === "select" ? (
                    <Select value={value} onValueChange={onChange}>
                      <SelectTrigger id={id} className="h-11"><SelectValue /></SelectTrigger>
                      <SelectContent>{f.options?.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
                    </Select>
                  ) : f.type === "long" ? (
                    <Textarea id={id} className={f.key === "content" ? "min-h-56" : "min-h-20"} value={value} onChange={(e) => onChange(e.target.value)} />
                  ) : (
                    <Input id={id} className="h-11" type={f.type === "url" ? "url" : "text"} placeholder={f.type === "url" ? "https://" : undefined} value={value} onChange={(e) => onChange(e.target.value)} />
                  )}
                  {f.help && <p className="mt-1 text-sm text-muted-foreground">{f.help}</p>}
                </div>
              );
            })}
            <div className="flex items-center gap-3">
              <Switch id={`${kind}-publish`} checked={publish} onCheckedChange={setPublish} />
              <Label htmlFor={`${kind}-publish`}>Published on the website</Label>
            </div>
            <div className="flex flex-wrap justify-between gap-3">
              <Button type="submit" variant="gold" size="lg" disabled={save.isPending}>{save.isPending ? "Saving…" : "Save"}</Button>
              {editing !== "new" && editing && (
                <Button type="button" variant="destructive" size="lg" disabled={remove.isPending} onClick={() => { if (window.confirm("Delete this permanently?")) remove.mutate(editing.id); }}>Delete</Button>
              )}
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Content() {
  return (
    <>
      <PageTitle title="Website Content" intro="Articles, government schemes and verified lenders shown on the public website." />
      <Tabs defaultValue="blog_posts">
        <TabsList className="h-auto flex-wrap bg-card p-1.5">
          {(Object.keys(CONFIG) as Kind[]).map((k) => <TabsTrigger key={k} value={k} className="h-10 px-4 text-base">{CONFIG[k].title}</TabsTrigger>)}
        </TabsList>
        {(Object.keys(CONFIG) as Kind[]).map((k) => <TabsContent key={k} value={k} className="mt-5"><Manager kind={k} /></TabsContent>)}
      </Tabs>
    </>
  );
}

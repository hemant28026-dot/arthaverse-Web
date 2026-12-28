import { useState, type FormEvent } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { FollowUpForm, InternalNotes, PageTitle, StaffSelect, StateBox, logActivity, sanitiseSearch } from "@/components/admin/shared";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { formatINR } from "@/lib/finance";
import { ENQUIRY_STATUS, LOAN_TYPES, formatDate } from "@/lib/site";

const PER_PAGE = 25;
type Search = { status?: string; type?: string; q?: string; from?: string; page?: number };
type Enquiry = Tables<"customer_enquiries">;

export const Route = createFileRoute("/_authenticated/admin/leads")({
  validateSearch: (s: Record<string, unknown>): Search => {
    const str = (k: string) => (typeof s[k] === "string" && s[k] ? { [k]: (s[k] as string).slice(0, 60) } : {});
    const page = Number(s["page"]);
    return { ...str("status"), ...str("type"), ...str("q"), ...str("from"), ...(Number.isInteger(page) && page > 1 ? { page } : {}) };
  },
  head: () => ({ meta: [{ title: "Leads | Arthaverse Admin" }, { name: "description", content: "Manage enquiries and leads." }] }),
  component: Leads,
});

function Leads() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { user } = Route.useRouteContext();
  const qc = useQueryClient();
  const [q, setQ] = useState(search.q ?? "");
  const [openId, setOpenId] = useState<string | null>(null);
  const page = search.page ?? 1;

  const list = useQuery({
    queryKey: ["admin", "leads", search],
    placeholderData: keepPreviousData,
    queryFn: async () => {
      let query = supabase.from("customer_enquiries").select("*", { count: "exact" }).order("created_at", { ascending: false }).order("id");
      if (search.status) query = query.eq("status", search.status);
      if (search.type === "credit_score") query = query.eq("enquiry_kind", "credit_score");
      else if (search.type) query = query.eq("loan_type", search.type);
      if (search.from && /^\d{4}-\d{2}-\d{2}$/.test(search.from)) query = query.gte("created_at", search.from);
      const term = search.q ? sanitiseSearch(search.q) : "";
      if (term) query = query.or(`full_name.ilike.%${term}%,mobile.ilike.%${term}%,reference.ilike.%${term}%`);
      const r = await query.range((page - 1) * PER_PAGE, page * PER_PAGE - 1);
      if (r.error) throw new Error(r.error.message);
      return { rows: r.data, total: r.count ?? 0 };
    },
  });

  const setFilter = (patch: Search) =>
    void navigate({
      to: ".",
      search: (prev) => {
        const next: Search = { ...prev, ...patch };
        delete next.page;
        for (const k of Object.keys(next) as (keyof Search)[]) if (!next[k]) delete next[k];
        return next;
      },
    });

  const update = useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: { status?: string; assigned_to?: string | null } }) => {
      const { error } = await supabase.from("customer_enquiries").update(patch).eq("id", id);
      if (error) throw new Error("The change could not be saved.");
      await logActivity(user.id, patch.status ? "lead_status_changed" : "lead_assigned", "customer_enquiries", id, { status: patch.status ?? null, assigned_to: patch.assigned_to ?? null });
    },
    onSuccess: () => { toast.success("Saved"); void qc.invalidateQueries({ queryKey: ["admin"] }); },
    onError: (e) => toast.error(e.message),
  });

  const convert = useMutation({
    mutationFn: async (e: Enquiry) => {
      const app = await supabase.from("loan_applications").insert({
        enquiry_id: e.id, user_id: e.user_id, customer_name: e.full_name, mobile: e.mobile, email: e.email,
        loan_type: e.loan_type ?? "Personal Loan", requested_amount: e.loan_amount, assigned_to: e.assigned_to ?? user.id, latest_update: "Your application has been started by the Arthaverse team.",
      }).select("id, reference").single();
      if (app.error) throw new Error("The application could not be created.");
      const h = await supabase.from("application_status_history").insert({ application_id: app.data.id, status: "enquiry_received", note: "Application started from your enquiry.", changed_by: user.id });
      if (h.error) throw new Error("The application was created but its history could not be saved.");
      await supabase.from("customer_enquiries").update({ status: "converted" }).eq("id", e.id);
      if (e.user_id) await supabase.from("customer_notifications").insert({ user_id: e.user_id, title: `Application ${app.data.reference} started`, body: `We have started a ${e.loan_type ?? "loan"} application for you.` });
      await logActivity(user.id, "application_created", "loan_applications", app.data.id, { from_enquiry: e.reference });
      return app.data.reference;
    },
    onSuccess: (ref) => { toast.success(`Application ${ref} created`); void qc.invalidateQueries({ queryKey: ["admin"] }); },
    onError: (e) => toast.error(e.message),
  });

  const rows = list.data?.rows ?? [];
  const open = rows.find((r) => r.id === openId) ?? null;
  const pages = Math.max(1, Math.ceil((list.data?.total ?? 0) / PER_PAGE));

  return (
    <>
      <PageTitle title="Leads & Enquiries" {...(list.data ? { intro: `${list.data.total} matching` } : {})} />
      <div className="mb-5 grid gap-3 rounded-xl border border-border bg-card p-4 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <form onSubmit={(e: FormEvent) => { e.preventDefault(); setFilter({ q: q.trim() }); }} className="flex gap-2">
          <div className="flex-1"><Label htmlFor="lead-q" className="sr-only">Search</Label><Input id="lead-q" className="h-11" placeholder="Name, mobile or enquiry ID" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          <Button type="submit" className="h-11">Search</Button>
        </form>
        <div><Label htmlFor="lead-status" className="sr-only">Status</Label>
          <Select value={search.status ?? "all"} onValueChange={(v) => setFilter({ status: v === "all" ? "" : v })}>
            <SelectTrigger id="lead-status" className="h-11"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="all">All statuses</SelectItem>{Object.entries(ENQUIRY_STATUS).map(([k, l]) => <SelectItem key={k} value={k}>{l}</SelectItem>)}</SelectContent>
          </Select></div>
        <div><Label htmlFor="lead-type" className="sr-only">Loan category</Label>
          <Select value={search.type ?? "all"} onValueChange={(v) => setFilter({ type: v === "all" ? "" : v })}>
            <SelectTrigger id="lead-type" className="h-11"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="all">All categories</SelectItem>{LOAN_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}<SelectItem value="credit_score">Credit score assistance</SelectItem></SelectContent>
          </Select></div>
        <div><Label htmlFor="lead-from" className="sr-only">Submitted on or after</Label><Input id="lead-from" type="date" className="h-11" value={search.from ?? ""} onChange={(e) => setFilter({ from: e.target.value })} aria-label="Submitted on or after" /></div>
      </div>

      <StateBox loading={list.isLoading} error={list.isError} empty={list.data && rows.length === 0 ? "No enquiries match these filters." : false} onRetry={() => void list.refetch()} />
      {rows.length > 0 && (
        <ul className="space-y-3">
          {rows.map((e) => (
            <li key={e.id}>
              <button type="button" onClick={() => setOpenId(e.id)} className="grid w-full gap-2 rounded-xl border border-border bg-card p-4 text-left transition-colors hover:border-gold md:grid-cols-[1.4fr_1.2fr_1fr_auto] md:items-center">
                <span><span className="block font-semibold text-primary">{e.full_name}</span><span className="text-sm text-muted-foreground">{e.reference} · {e.mobile} · {e.city}</span></span>
                <span>{e.enquiry_kind === "credit_score" ? "Credit score assistance" : (e.loan_type ?? "General")}{e.loan_amount ? <span className="block text-sm text-muted-foreground">{formatINR(Number(e.loan_amount))}</span> : null}</span>
                <span className="text-sm text-muted-foreground">{formatDate(e.created_at)}</span>
                <Badge variant={e.status === "new" ? "default" : "secondary"}>{ENQUIRY_STATUS[e.status] ?? e.status}</Badge>
              </button>
            </li>
          ))}
        </ul>
      )}
      {pages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-4">
          <Button variant="outline" disabled={page <= 1} onClick={() => void navigate({ to: ".", search: (p) => ({ ...p, page: page - 1 }) })}>Previous</Button>
          <span>Page {page} of {pages}</span>
          <Button variant="outline" disabled={page >= pages} onClick={() => void navigate({ to: ".", search: (p) => ({ ...p, page: page + 1 }) })}>Next</Button>
        </div>
      )}

      <Sheet open={open !== null} onOpenChange={(o) => !o && setOpenId(null)}>
        <SheetContent className="w-full overflow-y-auto p-6 sm:max-w-xl">
          {open && (
            <div className="space-y-6">
              <div>
                <SheetTitle className="font-display text-2xl text-primary">{open.full_name}</SheetTitle>
                <SheetDescription>{open.reference} · submitted {formatDate(open.created_at)}</SheetDescription>
              </div>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-[0.95rem]">
                <div><dt className="text-sm text-muted-foreground">Mobile</dt><dd><a className="font-semibold text-primary underline" href={`tel:+91${open.mobile}`}>{open.mobile}</a></dd></div>
                <div><dt className="text-sm text-muted-foreground">Email</dt><dd className="break-all">{open.email ?? "—"}</dd></div>
                <div><dt className="text-sm text-muted-foreground">City</dt><dd>{open.city}</dd></div>
                <div><dt className="text-sm text-muted-foreground">Request</dt><dd>{open.enquiry_kind === "credit_score" ? "Credit score assistance" : (open.loan_type ?? "General")}</dd></div>
                <div><dt className="text-sm text-muted-foreground">Amount needed</dt><dd>{open.loan_amount ? formatINR(Number(open.loan_amount)) : "—"}</dd></div>
                <div><dt className="text-sm text-muted-foreground">Employment</dt><dd>{open.employment_type ?? "—"}</dd></div>
                <div><dt className="text-sm text-muted-foreground">Monthly income</dt><dd>{open.monthly_income ? formatINR(Number(open.monthly_income)) : "—"}</dd></div>
                <div><dt className="text-sm text-muted-foreground">Consent</dt><dd>{open.consent ? `Given ${formatDate(open.consent_at)}` : "Not recorded"}</dd></div>
                <div className="col-span-2"><dt className="text-sm text-muted-foreground">Message</dt><dd className="whitespace-pre-line">{open.message ?? "—"}</dd></div>
                <div className="col-span-2"><dt className="text-sm text-muted-foreground">Customer account</dt><dd>{open.user_id ? "Linked to a registered customer" : "No account linked yet"}</dd></div>
              </dl>
              <div className="grid gap-4 sm:grid-cols-2">
                <div><Label htmlFor="d-status">Lead status</Label>
                  <Select value={open.status} onValueChange={(v) => update.mutate({ id: open.id, patch: { status: v } })}>
                    <SelectTrigger id="d-status" className="h-11"><SelectValue /></SelectTrigger>
                    <SelectContent>{Object.entries(ENQUIRY_STATUS).map(([k, l]) => <SelectItem key={k} value={k}>{l}</SelectItem>)}</SelectContent>
                  </Select></div>
                <div><Label htmlFor="d-assign">Assigned to</Label><StaffSelect id="d-assign" value={open.assigned_to} onChange={(v) => update.mutate({ id: open.id, patch: { assigned_to: v } })} /></div>
              </div>
              {open.enquiry_kind === "loan" && open.status !== "converted" && (
                <Button variant="gold" size="lg" disabled={convert.isPending} onClick={() => convert.mutate(open)}>{convert.isPending ? "Creating…" : "Create loan application"}</Button>
              )}
              <FollowUpForm target={{ enquiryId: open.id }} userId={user.id} />
              <InternalNotes target={{ enquiryId: open.id }} userId={user.id} />
            </div>
          )}
        </SheetContent>
      </Sheet>
    </>
  );
}

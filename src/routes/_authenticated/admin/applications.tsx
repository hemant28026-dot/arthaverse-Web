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
import { Textarea } from "@/components/ui/textarea";
import { FollowUpForm, InternalNotes, PageTitle, StaffSelect, StateBox, logActivity, sanitiseSearch } from "@/components/admin/shared";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { formatINR } from "@/lib/finance";
import { APPLICATION_STATUS, DOCUMENT_STATUS, formatDate } from "@/lib/site";

const PER_PAGE = 25;
type Search = { status?: string; q?: string; page?: number };
type App = Tables<"loan_applications">;

export const Route = createFileRoute("/_authenticated/admin/applications")({
  validateSearch: (s: Record<string, unknown>): Search => {
    const status = s["status"];
    const q = s["q"];
    const page = Number(s["page"]);
    return { ...(typeof status === "string" && status ? { status } : {}), ...(typeof q === "string" && q ? { q: q.slice(0, 60) } : {}), ...(Number.isInteger(page) && page > 1 ? { page } : {}) };
  },
  head: () => ({ meta: [{ title: "Applications | Arthaverse Admin" }, { name: "description", content: "Manage loan applications." }] }),
  component: Applications,
});

function Detail({ app, userId }: { app: App; userId: string }) {
  const qc = useQueryClient();
  const refresh = () => void qc.invalidateQueries({ queryKey: ["admin"] });
  const [status, setStatus] = useState(app.status);
  const [note, setNote] = useState("");
  const [lender, setLender] = useState(app.lender_name ?? "");
  const [doc, setDoc] = useState({ name: "", instructions: "", due: "" });

  const extras = useQuery({
    queryKey: ["admin", "application", app.id],
    queryFn: async () => {
      const [h, d] = await Promise.all([
        supabase.from("application_status_history").select("id, status, note, created_at").eq("application_id", app.id).order("created_at", { ascending: false }).limit(100),
        supabase.from("document_requests").select("id, document_name, instructions, due_date, status, remarks, created_at").eq("application_id", app.id).order("created_at", { ascending: false }).limit(100),
      ]);
      if (h.error || d.error) throw new Error("Could not load");
      return { history: h.data, documents: d.data };
    },
  });

  const saveStatus = useMutation({
    mutationFn: async () => {
      const text = note.trim().slice(0, 500) || null;
      const u = await supabase.from("loan_applications").update({ status, latest_update: text ?? `Status changed to ${APPLICATION_STATUS[status] ?? status}.`, lender_name: lender.trim().slice(0, 120) || null }).eq("id", app.id);
      if (u.error) throw new Error("The status could not be saved.");
      if (status !== app.status || text) {
        const h = await supabase.from("application_status_history").insert({ application_id: app.id, status, note: text, changed_by: userId });
        if (h.error) throw new Error("The status was saved but its history entry failed.");
        if (app.user_id) await supabase.from("customer_notifications").insert({ user_id: app.user_id, title: `${app.reference}: ${APPLICATION_STATUS[status] ?? status}`, body: text });
      }
      await logActivity(userId, "application_status_changed", "loan_applications", app.id, { status });
    },
    onSuccess: () => { setNote(""); toast.success("Application updated"); refresh(); },
    onError: (e) => toast.error(e.message),
  });

  const assign = useMutation({
    mutationFn: async (assigned_to: string | null) => {
      const { error } = await supabase.from("loan_applications").update({ assigned_to }).eq("id", app.id);
      if (error) throw new Error("The assignment could not be saved.");
    },
    onSuccess: () => { toast.success("Saved"); refresh(); },
    onError: (e) => toast.error(e.message),
  });

  const addDoc = useMutation({
    mutationFn: async () => {
      if (!doc.name.trim()) throw new Error("Enter the document name.");
      const { error } = await supabase.from("document_requests").insert({ application_id: app.id, document_name: doc.name.trim().slice(0, 150), instructions: doc.instructions.trim().slice(0, 500) || null, due_date: doc.due || null });
      if (error) throw new Error("The document request could not be saved.");
      if (app.user_id) await supabase.from("customer_notifications").insert({ user_id: app.user_id, title: `Document requested: ${doc.name.trim().slice(0, 150)}`, body: `For application ${app.reference}.` });
    },
    onSuccess: () => { setDoc({ name: "", instructions: "", due: "" }); toast.success("Document requested"); refresh(); },
    onError: (e) => toast.error(e.message),
  });

  const setDocStatus = useMutation({
    mutationFn: async ({ id, value, remarks }: { id: string; value: string; remarks: string | null }) => {
      const { error } = await supabase.from("document_requests").update({ status: value, remarks }).eq("id", id);
      if (error) throw new Error("The document could not be updated.");
    },
    onSuccess: refresh,
    onError: (e) => toast.error(e.message),
  });

  return (
    <div className="space-y-6">
      <div>
        <SheetTitle className="font-display text-2xl text-primary">{app.customer_name}</SheetTitle>
        <SheetDescription>{app.reference} · {app.loan_type} · started {formatDate(app.created_at)}</SheetDescription>
      </div>
      <dl className="grid grid-cols-2 gap-3 text-[0.95rem]">
        <div><dt className="text-sm text-muted-foreground">Mobile</dt><dd><a className="font-semibold text-primary underline" href={`tel:+91${app.mobile}`}>{app.mobile}</a></dd></div>
        <div><dt className="text-sm text-muted-foreground">Requested amount</dt><dd>{app.requested_amount ? formatINR(Number(app.requested_amount)) : "—"}</dd></div>
        <div className="col-span-2"><dt className="text-sm text-muted-foreground">Customer account</dt><dd>{app.user_id ? "Linked: the customer sees status updates in their dashboard" : "Not linked: the customer has no account with this email yet"}</dd></div>
      </dl>

      <form className="space-y-3 rounded-xl border border-border p-4" onSubmit={(e: FormEvent) => { e.preventDefault(); saveStatus.mutate(); }}>
        <h3 className="font-sans text-base font-semibold text-primary">Update status</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <div><Label htmlFor="a-status">Status</Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger id="a-status" className="h-11"><SelectValue /></SelectTrigger>
              <SelectContent>{Object.entries(APPLICATION_STATUS).map(([k, l]) => <SelectItem key={k} value={k}>{l}</SelectItem>)}</SelectContent>
            </Select></div>
          <div><Label htmlFor="a-lender">Lender (only if verified)</Label><Input id="a-lender" className="h-11" value={lender} onChange={(e) => setLender(e.target.value)} /></div>
        </div>
        <div><Label htmlFor="a-note">Explanation for the customer (visible to them)</Label><Textarea id="a-note" value={note} onChange={(e) => setNote(e.target.value)} /></div>
        <Button type="submit" disabled={saveStatus.isPending}>{saveStatus.isPending ? "Saving…" : "Save update"}</Button>
      </form>

      <div><Label htmlFor="a-assign">Assigned to</Label><StaffSelect id="a-assign" value={app.assigned_to} onChange={(v) => assign.mutate(v)} /></div>

      <section>
        <h3 className="font-sans text-base font-semibold text-primary">Document requests</h3>
        <form className="mt-2 grid gap-2" onSubmit={(e: FormEvent) => { e.preventDefault(); addDoc.mutate(); }}>
          <div className="grid gap-2 sm:grid-cols-[1fr_10rem]">
            <div><Label htmlFor="doc-name" className="sr-only">Document name</Label><Input id="doc-name" placeholder="Document name" value={doc.name} onChange={(e) => setDoc((d) => ({ ...d, name: e.target.value }))} /></div>
            <div><Label htmlFor="doc-due" className="sr-only">Needed by</Label><Input id="doc-due" type="date" aria-label="Needed by" value={doc.due} onChange={(e) => setDoc((d) => ({ ...d, due: e.target.value }))} /></div>
          </div>
          <div><Label htmlFor="doc-ins" className="sr-only">Instructions</Label><Input id="doc-ins" placeholder="Submission instructions for the customer" value={doc.instructions} onChange={(e) => setDoc((d) => ({ ...d, instructions: e.target.value }))} /></div>
          <div><Button type="submit" size="sm" variant="outline" disabled={addDoc.isPending}>Request document</Button></div>
        </form>
        <ul className="mt-3 space-y-2">
          {extras.isLoading && <li className="text-sm text-muted-foreground">Loading…</li>}
          {extras.isError && <li className="text-sm text-destructive">Documents could not be loaded.</li>}
          {extras.data?.documents.length === 0 && <li className="text-sm text-muted-foreground">No documents requested yet.</li>}
          {extras.data?.documents.map((d) => (
            <li key={d.id} className="rounded-lg bg-secondary p-3 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold">{d.document_name}</span>
                <Select value={d.status} onValueChange={(v) => {
                  const remarks = v === "incomplete" ? window.prompt("Reason the document is incomplete (shown to the customer):", d.remarks ?? "") : d.remarks;
                  setDocStatus.mutate({ id: d.id, value: v, remarks: remarks ? remarks.slice(0, 300) : null });
                }}>
                  <SelectTrigger className="h-9 w-36" aria-label={`Status of ${d.document_name}`}><SelectValue /></SelectTrigger>
                  <SelectContent>{Object.entries(DOCUMENT_STATUS).map(([k, l]) => <SelectItem key={k} value={k}>{l}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <p className="text-xs text-muted-foreground">Requested {formatDate(d.created_at)}{d.due_date ? ` · needed by ${formatDate(d.due_date)}` : ""}{d.remarks ? ` · ${d.remarks}` : ""}</p>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h3 className="font-sans text-base font-semibold text-primary">Status timeline</h3>
        <ul className="mt-2 space-y-2 border-l-2 border-gold pl-4 text-sm">
          {extras.data?.history.map((h) => <li key={h.id}><span className="font-semibold">{APPLICATION_STATUS[h.status] ?? h.status}</span> · {formatDate(h.created_at)}{h.note && <span className="block">{h.note}</span>}</li>)}
        </ul>
      </section>
      <FollowUpForm target={{ applicationId: app.id }} userId={userId} />
      <InternalNotes target={{ applicationId: app.id }} userId={userId} />
    </div>
  );
}

function Applications() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { user } = Route.useRouteContext();
  const [q, setQ] = useState(search.q ?? "");
  const [openId, setOpenId] = useState<string | null>(null);
  const page = search.page ?? 1;
  const list = useQuery({
    queryKey: ["admin", "applications", search],
    placeholderData: keepPreviousData,
    queryFn: async () => {
      let query = supabase.from("loan_applications").select("*", { count: "exact" }).order("created_at", { ascending: false }).order("id");
      if (search.status) query = query.eq("status", search.status);
      const term = search.q ? sanitiseSearch(search.q) : "";
      if (term) query = query.or(`customer_name.ilike.%${term}%,mobile.ilike.%${term}%,reference.ilike.%${term}%,loan_type.ilike.%${term}%`);
      const r = await query.range((page - 1) * PER_PAGE, page * PER_PAGE - 1);
      if (r.error) throw new Error(r.error.message);
      return { rows: r.data, total: r.count ?? 0 };
    },
  });
  const rows = list.data?.rows ?? [];
  const open = rows.find((r) => r.id === openId) ?? null;
  const pages = Math.max(1, Math.ceil((list.data?.total ?? 0) / PER_PAGE));
  const go = (next: Search) => void navigate({ to: ".", search: next });
  return (
    <>
      <PageTitle title="Loan Applications" intro="Create an application from a lead on the Leads page." />
      <div className="mb-5 grid gap-3 rounded-xl border border-border bg-card p-4 md:grid-cols-[2fr_1fr]">
        <form className="flex gap-2" onSubmit={(e: FormEvent) => { e.preventDefault(); go({ ...(q.trim() ? { q: q.trim() } : {}), ...(search.status ? { status: search.status } : {}) }); }}>
          <div className="flex-1"><Label htmlFor="app-q" className="sr-only">Search</Label><Input id="app-q" className="h-11" placeholder="Name, mobile, application ID or loan type" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          <Button type="submit" className="h-11">Search</Button>
        </form>
        <div><Label htmlFor="app-status" className="sr-only">Status</Label>
          <Select value={search.status ?? "all"} onValueChange={(v) => go({ ...(search.q ? { q: search.q } : {}), ...(v === "all" ? {} : { status: v }) })}>
            <SelectTrigger id="app-status" className="h-11"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="all">All statuses</SelectItem>{Object.entries(APPLICATION_STATUS).map(([k, l]) => <SelectItem key={k} value={k}>{l}</SelectItem>)}</SelectContent>
          </Select></div>
      </div>
      <StateBox loading={list.isLoading} error={list.isError} empty={list.data && rows.length === 0 ? "No applications match." : false} onRetry={() => void list.refetch()} />
      <ul className="space-y-3">
        {rows.map((a) => (
          <li key={a.id}>
            <button type="button" onClick={() => setOpenId(a.id)} className="grid w-full gap-2 rounded-xl border border-border bg-card p-4 text-left transition-colors hover:border-gold md:grid-cols-[1.4fr_1.2fr_1fr_auto] md:items-center">
              <span><span className="block font-semibold text-primary">{a.customer_name}</span><span className="text-sm text-muted-foreground">{a.reference} · {a.mobile}</span></span>
              <span>{a.loan_type}{a.requested_amount ? <span className="block text-sm text-muted-foreground">{formatINR(Number(a.requested_amount))}</span> : null}</span>
              <span className="text-sm text-muted-foreground">Updated {formatDate(a.updated_at)}</span>
              <Badge variant="secondary">{APPLICATION_STATUS[a.status] ?? a.status}</Badge>
            </button>
          </li>
        ))}
      </ul>
      {pages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-4">
          <Button variant="outline" disabled={page <= 1} onClick={() => go({ ...search, page: page - 1 })}>Previous</Button>
          <span>Page {page} of {pages}</span>
          <Button variant="outline" disabled={page >= pages} onClick={() => go({ ...search, page: page + 1 })}>Next</Button>
        </div>
      )}
      <Sheet open={open !== null} onOpenChange={(o) => !o && setOpenId(null)}>
        <SheetContent className="w-full overflow-y-auto p-6 sm:max-w-xl">{open && <Detail key={open.id + open.updated_at} app={open} userId={user.id} />}</SheetContent>
      </Sheet>
    </>
  );
}

import { useState, type FormEvent, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { formatDate } from "@/lib/site";

export const sanitiseSearch = (q: string) => q.replace(/[%_,()*\\]/g, " ").trim().slice(0, 60);

export async function logActivity(actorId: string, action: string, entity: string, entityId: string, details?: Record<string, string | null>) {
  const { error } = await supabase.from("activity_logs").insert({ actor_id: actorId, action, entity, entity_id: entityId, details: details ?? null });
  if (error) console.error("activity log failed", error.message);
}

export function PageTitle({ title, intro, children }: { title: string; intro?: string; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-3xl font-semibold text-primary">{title}</h1>
        {intro && <p className="mt-1 text-muted-foreground">{intro}</p>}
      </div>
      {children}
    </div>
  );
}

export function StateBox({ loading, error, empty, onRetry }: { loading: boolean; error: boolean; empty: string | false; onRetry: () => void }) {
  if (loading) return <p role="status" className="rounded-xl border border-border bg-card p-8 text-center text-muted-foreground">Loading…</p>;
  if (error)
    return (
      <div role="alert" className="rounded-xl border border-destructive/40 bg-card p-8 text-center">
        <p className="font-semibold text-destructive">This could not be loaded.</p>
        <Button className="mt-3" variant="outline" onClick={onRetry}>Try again</Button>
      </div>
    );
  if (empty) return <p className="rounded-xl border border-dashed border-input bg-card p-8 text-center text-muted-foreground">{empty}</p>;
  return null;
}

/** Team members who can be given work. */
export function useStaff() {
  return useQuery({
    queryKey: ["admin", "staff"],
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const roles = await supabase.from("user_roles").select("user_id, role").in("role", ["owner", "admin", "team_member"]).limit(500);
      if (roles.error) throw new Error(roles.error.message);
      const ids = [...new Set(roles.data.map((r) => r.user_id))];
      if (ids.length === 0) return [];
      const profiles = await supabase.from("profiles").select("id, full_name").in("id", ids);
      if (profiles.error) throw new Error(profiles.error.message);
      return profiles.data.map((p) => ({ id: p.id, name: p.full_name || "Team member" }));
    },
  });
}

export function StaffSelect({ value, onChange, id }: { value: string | null; onChange: (v: string | null) => void; id: string }) {
  const staff = useStaff();
  return (
    <Select value={value ?? "none"} onValueChange={(v) => onChange(v === "none" ? null : v)}>
      <SelectTrigger id={id} className="h-11"><SelectValue placeholder="Unassigned" /></SelectTrigger>
      <SelectContent>
        <SelectItem value="none">Unassigned</SelectItem>
        {(staff.data ?? []).map((s) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
      </SelectContent>
    </Select>
  );
}

type Target = { enquiryId: string } | { applicationId: string };
const col = (t: Target) => ("enquiryId" in t ? { column: "enquiry_id" as const, id: t.enquiryId } : { column: "application_id" as const, id: t.applicationId });

export function InternalNotes({ target, userId }: { target: Target; userId: string }) {
  const { column, id } = col(target);
  const qc = useQueryClient();
  const [body, setBody] = useState("");
  const key = ["admin", "notes", column, id];
  const notes = useQuery({
    queryKey: key,
    queryFn: async () => {
      const r = await supabase.from("internal_notes").select("id, body, created_at").eq(column, id).order("created_at", { ascending: false }).limit(100);
      if (r.error) throw new Error(r.error.message);
      return r.data;
    },
  });
  const add = useMutation({
    mutationFn: async () => {
      const text = body.trim().slice(0, 2000);
      if (!text) throw new Error("Write a note first.");
      const { error } = await supabase.from("internal_notes").insert({ [column]: id, body: text, author_id: userId } as { body: string; author_id: string; enquiry_id?: string; application_id?: string });
      if (error) throw new Error("The note could not be saved.");
    },
    onSuccess: () => { setBody(""); void qc.invalidateQueries({ queryKey: key }); },
    onError: (e) => toast.error(e.message),
  });
  return (
    <section>
      <h3 className="font-sans text-base font-semibold text-primary">Internal notes <span className="font-normal text-muted-foreground">(never shown to customers)</span></h3>
      <form className="mt-2 space-y-2" onSubmit={(e: FormEvent) => { e.preventDefault(); add.mutate(); }}>
        <Label htmlFor={`note-${id}`} className="sr-only">New internal note</Label>
        <Textarea id={`note-${id}`} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Discussion summary, pending items, handover details…" />
        <Button type="submit" size="sm" disabled={add.isPending}>Add note</Button>
      </form>
      <ul className="mt-3 space-y-2">
        {notes.isLoading && <li className="text-sm text-muted-foreground">Loading notes…</li>}
        {notes.isError && <li className="text-sm text-destructive">Notes could not be loaded.</li>}
        {notes.data?.length === 0 && <li className="text-sm text-muted-foreground">No notes yet.</li>}
        {notes.data?.map((n) => <li key={n.id} className="rounded-lg bg-secondary p-3 text-sm"><p className="whitespace-pre-line">{n.body}</p><p className="mt-1 text-xs text-muted-foreground">{formatDate(n.created_at)}</p></li>)}
      </ul>
    </section>
  );
}

export function FollowUpForm({ target, userId }: { target: Target; userId: string }) {
  const { column, id } = col(target);
  const qc = useQueryClient();
  const [due, setDue] = useState("");
  const [text, setText] = useState("");
  const add = useMutation({
    mutationFn: async () => {
      if (!due) throw new Error("Choose a follow-up date.");
      if (!text.trim()) throw new Error("Describe the follow-up.");
      const { error } = await supabase.from("follow_up_tasks").insert({ [column]: id, due_date: due, description: text.trim().slice(0, 500), assigned_to: userId, created_by: userId } as { due_date: string; description: string; assigned_to: string; created_by: string; enquiry_id?: string; application_id?: string });
      if (error) throw new Error("The follow-up could not be saved.");
    },
    onSuccess: () => { setDue(""); setText(""); toast.success("Follow-up added"); void qc.invalidateQueries({ queryKey: ["admin"] }); },
    onError: (e) => toast.error(e.message),
  });
  return (
    <form className="space-y-2" onSubmit={(e: FormEvent) => { e.preventDefault(); add.mutate(); }}>
      <h3 className="font-sans text-base font-semibold text-primary">Add a follow-up</h3>
      <div className="grid gap-2 sm:grid-cols-[10rem_1fr]">
        <div><Label htmlFor={`fu-date-${id}`} className="sr-only">Follow-up date</Label><Input id={`fu-date-${id}`} type="date" value={due} onChange={(e) => setDue(e.target.value)} /></div>
        <div><Label htmlFor={`fu-text-${id}`} className="sr-only">Follow-up description</Label><Input id={`fu-text-${id}`} placeholder="What needs to be done?" value={text} onChange={(e) => setText(e.target.value)} /></div>
      </div>
      <Button type="submit" size="sm" variant="outline" disabled={add.isPending}>Add follow-up</Button>
    </form>
  );
}

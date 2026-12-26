import { useState, type FormEvent } from "react";
import { queryOptions, useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Bell, Check, CircleAlert, FileText, LogOut } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ContactButtons } from "@/components/site/blocks";
import { Logo } from "@/components/site/Logo";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { formatINR, normaliseIndianMobile } from "@/lib/finance";
import { APPLICATION_STATUS, APPLICATION_STEPS, DOCUMENT_STATUS, ENQUIRY_STATUS, formatDate } from "@/lib/site";
import { cn } from "@/lib/utils";

const must = <T,>(r: { data: T | null; error: { message: string } | null }): T => {
  if (r.error || r.data === null) throw new Error(r.error?.message ?? "Could not load");
  return r.data;
};

const dashboardQuery = (userId: string) =>
  queryOptions({
    queryKey: ["dashboard", userId],
    queryFn: async () => {
      const [profile, enquiries, applications, notifications] = await Promise.all([
        supabase.from("profiles").select("full_name, phone, city").eq("id", userId).maybeSingle(),
        supabase.from("customer_enquiries").select("id, reference, enquiry_kind, loan_type, loan_amount, status, created_at").eq("user_id", userId).order("created_at", { ascending: false }).limit(100),
        supabase.from("loan_applications").select("id, reference, loan_type, requested_amount, status, latest_update, created_at, updated_at").eq("user_id", userId).order("created_at", { ascending: false }).limit(100),
        supabase.from("customer_notifications").select("id, title, body, read_at, created_at").eq("user_id", userId).order("created_at", { ascending: false }).limit(50),
      ]);
      if (profile.error) throw new Error(profile.error.message);
      const apps = must(applications);
      const ids = apps.map((a) => a.id);
      const [history, documents] = ids.length
        ? await Promise.all([
            supabase.from("application_status_history").select("id, application_id, status, note, created_at").in("application_id", ids).order("created_at").limit(1000),
            supabase.from("document_requests").select("id, application_id, document_name, instructions, due_date, status, remarks, created_at").in("application_id", ids).order("created_at", { ascending: false }).limit(500),
          ])
        : [{ data: [], error: null }, { data: [], error: null }];
      return { profile: profile.data, enquiries: must(enquiries), applications: apps, notifications: must(notifications), history: must(history), documents: must(documents) };
    },
  });

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "My Dashboard | Arthaverse Financial Services" }, { name: "description", content: "Your Arthaverse enquiries, loan applications and updates." }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(dashboardQuery(context.user.id)),
  errorComponent: () => (
    <div className="container-page py-20 text-center">
      <p className="text-xl font-semibold text-primary">Your dashboard could not be loaded.</p>
      <Button className="mt-4" size="lg" onClick={() => window.location.reload()}>Try again</Button>
    </div>
  ),
  notFoundComponent: () => <p className="p-10">Page not found.</p>,
  component: Dashboard,
});

function Empty({ children }: { children: React.ReactNode }) {
  return <div className="rounded-xl border border-dashed border-input bg-card p-8 text-center text-muted-foreground">{children}</div>;
}

function Tracker({ status }: { status: string }) {
  const index = APPLICATION_STEPS.findIndex((s) => s.key === status);
  if (index === -1) {
    return (
      <p className="flex items-center gap-2 rounded-lg bg-accent/70 p-3 font-semibold">
        <CircleAlert className="size-5 text-warning" aria-hidden /> Current status: {APPLICATION_STATUS[status] ?? status}
      </p>
    );
  }
  return (
    <ol className="grid gap-3 sm:grid-cols-4" aria-label="Application progress">
      {APPLICATION_STEPS.map((s, i) => {
        const state = i < index ? "done" : i === index ? "current" : "todo";
        return (
          <li key={s.key} className={cn("rounded-lg border p-3 text-sm", state === "current" ? "border-gold bg-accent" : state === "done" ? "border-border bg-secondary" : "border-dashed border-input text-muted-foreground")} aria-current={state === "current" ? "step" : undefined}>
            <span className="flex items-center gap-2 font-semibold">
              <span className={cn("flex size-6 shrink-0 items-center justify-center rounded-full text-xs", state === "todo" ? "bg-muted" : "bg-primary text-primary-foreground")}>
                {state === "done" ? <Check className="size-3.5" aria-hidden /> : i + 1}
              </span>
              {s.label}
            </span>
            <span className="mt-1 block">{state === "done" ? "Completed" : state === "current" ? s.help : "Not yet reached"}</span>
          </li>
        );
      })}
    </ol>
  );
}

function Dashboard() {
  const { user } = Route.useRouteContext();
  const { signOut, isStaff } = useAuth();
  const queryClient = useQueryClient();
  const { data } = useSuspenseQuery(dashboardQuery(user.id));
  const openDocs = data.documents.filter((d) => d.status === "requested" || d.status === "incomplete");
  const actionApps = data.applications.filter((a) => a.status === "action_required" || a.status === "documents_pending");
  const active = data.applications.filter((a) => !["rejected", "disbursed", "withdrawn"].includes(a.status));
  const unread = data.notifications.filter((n) => !n.read_at);
  const name = data.profile?.full_name || user.email || "Customer";

  const markRead = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("customer_notifications").update({ read_at: new Date().toISOString() }).eq("user_id", user.id).is("read_at", null);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["dashboard", user.id] }),
    onError: () => toast.error("Could not update. Please try again."),
  });

  const [profile, setProfile] = useState({ full_name: data.profile?.full_name ?? "", phone: data.profile?.phone ?? "", city: data.profile?.city ?? "" });
  const saveProfile = useMutation({
    mutationFn: async () => {
      const phone = profile.phone ? normaliseIndianMobile(profile.phone) : null;
      if (profile.full_name.trim().length < 2) throw new Error("Please enter your full name.");
      if (profile.phone && !phone) throw new Error("Enter a valid 10-digit Indian mobile number.");
      const { error } = await supabase.from("profiles").upsert({ id: user.id, full_name: profile.full_name.trim().slice(0, 100), phone, city: profile.city.trim().slice(0, 100) || null });
      if (error) throw new Error("Could not save your profile. Please try again.");
    },
    onSuccess: () => {
      toast.success("Profile saved");
      void queryClient.invalidateQueries({ queryKey: ["dashboard", user.id] });
    },
    onError: (e) => toast.error(e.message),
  });

  const stat = (label: string, value: number) => (
    <div className="rounded-xl border border-border bg-card p-5">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 font-display text-3xl font-semibold text-primary">{value}</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-secondary">
      <header className="border-b border-border bg-background">
        <div className="container-page flex h-[4.5rem] items-center justify-between gap-3">
          <Logo />
          <div className="flex items-center gap-2">
            {isStaff && <Button asChild variant="outline" size="lg" className="px-4"><Link to="/admin">Admin</Link></Button>}
            <Button variant="outline" size="lg" className="px-4" onClick={() => void signOut()}><LogOut aria-hidden /> <span className="hidden sm:inline">Sign out</span></Button>
          </div>
        </div>
      </header>
      <main className="container-page py-8 md:py-10">
        <h1 className="text-3xl font-semibold text-primary md:text-4xl">Welcome, {name}</h1>
        <p className="mt-2 text-muted-foreground">Follow your enquiries and loan applications here.</p>

        <Tabs defaultValue="overview" className="mt-8">
          <TabsList className="h-auto w-full flex-wrap justify-start gap-1 bg-card p-1.5">
            {[["overview", "Overview"], ["enquiries", "My Enquiries"], ["applications", "My Applications"], ["documents", "Documents"], ["updates", `Updates${unread.length ? ` (${unread.length})` : ""}`], ["profile", "My Profile"]].map(([v, l]) => (
              <TabsTrigger key={v} value={v ?? ""} className="h-10 px-4 text-base">{l}</TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="overview" className="mt-6 space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {stat("Total enquiries", data.enquiries.length)}
              {stat("Active applications", active.length)}
              {stat("Pending actions", openDocs.length + actionApps.length)}
              {stat("Unread updates", unread.length)}
            </div>
            <section className="rounded-xl border border-border bg-card p-6">
              <h2 className="text-xl font-semibold text-primary">Pending actions</h2>
              {openDocs.length + actionApps.length === 0 ? (
                <p className="mt-2 text-muted-foreground">Nothing is waiting on you right now.</p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {openDocs.map((d) => <li key={d.id} className="flex gap-2"><FileText className="mt-1 size-4 shrink-0 text-warning" aria-hidden />Submit document: <strong>{d.document_name}</strong>{d.due_date ? ` (by ${formatDate(d.due_date)})` : ""}</li>)}
                  {actionApps.map((a) => <li key={a.id} className="flex gap-2"><CircleAlert className="mt-1 size-4 shrink-0 text-warning" aria-hidden />{a.reference}: {a.latest_update ?? APPLICATION_STATUS[a.status]}</li>)}
                </ul>
              )}
            </section>
            <section className="rounded-xl border border-border bg-card p-6">
              <h2 className="text-xl font-semibold text-primary">Recent updates</h2>
              {data.notifications.length === 0 ? <p className="mt-2 text-muted-foreground">No updates yet.</p> : (
                <ul className="mt-3 space-y-3">
                  {data.notifications.slice(0, 3).map((n) => <li key={n.id}><p className="font-semibold">{n.title}</p><p className="text-sm text-muted-foreground">{formatDate(n.created_at)}</p></li>)}
                </ul>
              )}
            </section>
            <div className="flex flex-wrap gap-3">
              <Button asChild variant="gold" size="xl"><Link to="/contact">New Enquiry</Link></Button>
              <Button asChild variant="outline" size="xl"><Link to="/emi-calculator">EMI Calculator</Link></Button>
              <ContactButtons />
            </div>
          </TabsContent>

          <TabsContent value="enquiries" className="mt-6">
            {data.enquiries.length === 0 ? (
              <Empty>You have not submitted any enquiries while signed in. Enquiries sent with the same confirmed email address also appear here.</Empty>
            ) : (
              <ul className="space-y-4">
                {data.enquiries.map((e) => (
                  <li key={e.id} className="rounded-xl border border-border bg-card p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-semibold text-primary">{e.reference}</p>
                      <Badge variant="secondary">Status: {ENQUIRY_STATUS[e.status] ?? e.status}</Badge>
                    </div>
                    <p className="mt-2">{e.enquiry_kind === "credit_score" ? "Credit score assistance" : (e.loan_type ?? "General enquiry")}{e.loan_amount ? ` · ${formatINR(Number(e.loan_amount))}` : ""}</p>
                    <p className="text-sm text-muted-foreground">Submitted {formatDate(e.created_at)}</p>
                  </li>
                ))}
              </ul>
            )}
          </TabsContent>

          <TabsContent value="applications" className="mt-6 space-y-5">
            {data.applications.length === 0 ? (
              <Empty>No loan applications yet. When our team starts an application for you, it will appear here with its progress.</Empty>
            ) : (
              data.applications.map((a) => (
                <article key={a.id} className="rounded-xl border border-border bg-card p-5 md:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-sans text-lg font-semibold text-primary">{a.reference} · {a.loan_type}</h2>
                    <Badge>{APPLICATION_STATUS[a.status] ?? a.status}</Badge>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{a.requested_amount ? `Requested ${formatINR(Number(a.requested_amount))} · ` : ""}Started {formatDate(a.created_at)}</p>
                  {a.latest_update && <p className="mt-3"><span className="font-semibold">Latest update: </span>{a.latest_update}</p>}
                  <div className="mt-4"><Tracker status={a.status} /></div>
                  <details className="mt-4">
                    <summary className="cursor-pointer font-semibold text-primary">Status history</summary>
                    <ul className="mt-2 space-y-2 border-l-2 border-gold pl-4">
                      {data.history.filter((h) => h.application_id === a.id).map((h) => (
                        <li key={h.id}><span className="font-semibold">{APPLICATION_STATUS[h.status] ?? h.status}</span> <span className="text-sm text-muted-foreground">· {formatDate(h.created_at)}</span>{h.note && <span className="block text-[0.95rem]">{h.note}</span>}</li>
                      ))}
                    </ul>
                  </details>
                </article>
              ))
            )}
            <p className="rounded-lg bg-card p-4 text-sm text-muted-foreground">These statuses are used to track the assistance and application process. Final loan approval and disbursement are decided by the respective bank/NBFC.</p>
          </TabsContent>

          <TabsContent value="documents" className="mt-6">
            {data.documents.length === 0 ? <Empty>No documents have been requested.</Empty> : (
              <ul className="space-y-4">
                {data.documents.map((d) => (
                  <li key={d.id} className="rounded-xl border border-border bg-card p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-semibold text-primary">{d.document_name}</p>
                      <Badge variant={d.status === "received" ? "default" : "secondary"}>{DOCUMENT_STATUS[d.status] ?? d.status}</Badge>
                    </div>
                    {d.instructions && <p className="mt-2">{d.instructions}</p>}
                    {d.remarks && <p className="mt-1 text-[0.95rem]"><span className="font-semibold">Note from our team: </span>{d.remarks}</p>}
                    <p className="mt-2 text-sm text-muted-foreground">Requested {formatDate(d.created_at)}{d.due_date ? ` · Needed by ${formatDate(d.due_date)}` : ""}</p>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-4 rounded-lg bg-card p-4 text-sm text-muted-foreground">Online document upload is not available yet. Please hand over documents as instructed by your Arthaverse representative. Never share OTPs, PINs or passwords.</p>
          </TabsContent>

          <TabsContent value="updates" className="mt-6">
            {unread.length > 0 && <Button variant="outline" size="lg" className="mb-4" disabled={markRead.isPending} onClick={() => markRead.mutate()}>Mark all as read</Button>}
            {data.notifications.length === 0 ? <Empty>No updates yet.</Empty> : (
              <ul className="space-y-3">
                {data.notifications.map((n) => (
                  <li key={n.id} className={cn("flex gap-3 rounded-xl border bg-card p-5", n.read_at ? "border-border" : "border-gold")}>
                    <Bell className="mt-1 size-5 shrink-0 text-warning" aria-hidden />
                    <div>
                      <p className="font-semibold">{n.title} {!n.read_at && <span className="ml-1 text-sm font-medium text-warning">New</span>}</p>
                      {n.body && <p className="mt-1">{n.body}</p>}
                      <p className="mt-1 text-sm text-muted-foreground">{formatDate(n.created_at)}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </TabsContent>

          <TabsContent value="profile" className="mt-6">
            <form className="max-w-xl space-y-4 rounded-xl border border-border bg-card p-6" onSubmit={(e: FormEvent) => { e.preventDefault(); saveProfile.mutate(); }}>
              <div><Label htmlFor="pf-email">Email address</Label><Input id="pf-email" className="h-12 text-base" value={user.email ?? ""} disabled /><p className="mt-1 text-sm text-muted-foreground">Your sign-in email cannot be changed here.</p></div>
              <div><Label htmlFor="pf-name">Full name</Label><Input id="pf-name" className="h-12 text-base" value={profile.full_name} onChange={(e) => setProfile((p) => ({ ...p, full_name: e.target.value }))} /></div>
              <div><Label htmlFor="pf-phone">Mobile number</Label><Input id="pf-phone" className="h-12 text-base" type="tel" value={profile.phone} onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))} /></div>
              <div><Label htmlFor="pf-city">City</Label><Input id="pf-city" className="h-12 text-base" value={profile.city} onChange={(e) => setProfile((p) => ({ ...p, city: e.target.value }))} /></div>
              <Button type="submit" variant="gold" size="xl" disabled={saveProfile.isPending}>{saveProfile.isPending ? "Saving…" : "Save profile"}</Button>
            </form>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

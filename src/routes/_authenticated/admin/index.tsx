import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { PageTitle, StateBox } from "@/components/admin/shared";
import { supabase } from "@/integrations/supabase/client";
import { ENQUIRY_STATUS, formatDate } from "@/lib/site";

export const Route = createFileRoute("/_authenticated/admin/")({
  head: () => ({ meta: [{ title: "Admin Overview | Arthaverse" }, { name: "description", content: "Arthaverse private admin workspace." }] }),
  component: Overview,
});

const today = () => new Date().toISOString().slice(0, 10);

async function count(table: "customer_enquiries" | "loan_applications" | "document_requests" | "follow_up_tasks", filter: (q: any) => any) { // eslint-disable-line @typescript-eslint/no-explicit-any
  const { count: n, error } = await filter(supabase.from(table).select("id", { count: "exact", head: true }));
  if (error) throw new Error(error.message);
  return n ?? 0;
}

function Overview() {
  const stats = useQuery({
    queryKey: ["admin", "overview"],
    queryFn: async () => {
      const [total, fresh, pending, active, docs, review, approved, rejected, disbursed, due, latest] = await Promise.all([
        count("customer_enquiries", (q) => q),
        count("customer_enquiries", (q) => q.eq("status", "new")),
        count("customer_enquiries", (q) => q.in("status", ["contacted", "in_review", "documents_pending", "on_hold"])),
        count("loan_applications", (q) => q.not("status", "in", "(rejected,disbursed,withdrawn)")),
        count("document_requests", (q) => q.in("status", ["requested", "incomplete"])),
        count("loan_applications", (q) => q.in("status", ["submitted_to_lender", "under_lender_review"])),
        count("loan_applications", (q) => q.eq("status", "approved")),
        count("loan_applications", (q) => q.eq("status", "rejected")),
        count("loan_applications", (q) => q.eq("status", "disbursed")),
        count("follow_up_tasks", (q) => q.is("completed_at", null).lte("due_date", today())),
        supabase.from("customer_enquiries").select("id, reference, full_name, loan_type, enquiry_kind, status, created_at").order("created_at", { ascending: false }).limit(6),
      ]);
      if (latest.error) throw new Error(latest.error.message);
      return { cards: [["Total Enquiries", total], ["New Leads", fresh], ["Pending Leads", pending], ["Active Applications", active], ["Documents Pending", docs], ["Applications Under Review", review], ["Approved Applications", approved], ["Rejected Applications", rejected], ["Disbursed Applications", disbursed], ["Follow-ups Due", due]] as [string, number][], latest: latest.data };
    },
  });
  return (
    <>
      <PageTitle title="Overview" intro="Live figures from your records." />
      <StateBox loading={stats.isLoading} error={stats.isError} empty={false} onRetry={() => void stats.refetch()} />
      {stats.data && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {stats.data.cards.map(([label, value]) => (
              <div key={label} className="rounded-xl border border-border bg-card p-5">
                <p className="text-sm text-muted-foreground">{label}</p>
                <p className="mt-1 font-display text-3xl font-semibold text-primary">{value}</p>
              </div>
            ))}
          </div>
          <section className="mt-8 rounded-xl border border-border bg-card p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-semibold text-primary">Latest enquiries</h2>
              <Link to="/admin/leads" className="font-semibold text-primary hover:underline">View all →</Link>
            </div>
            {stats.data.latest.length === 0 ? (
              <p className="mt-3 text-muted-foreground">No enquiries yet. New enquiries from the website appear here.</p>
            ) : (
              <ul className="mt-3 divide-y divide-border">
                {stats.data.latest.map((e) => (
                  <li key={e.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                    <span><strong>{e.full_name}</strong> · {e.enquiry_kind === "credit_score" ? "Credit score assistance" : (e.loan_type ?? "General")} <span className="text-sm text-muted-foreground">({e.reference})</span></span>
                    <span className="text-sm text-muted-foreground">{ENQUIRY_STATUS[e.status] ?? e.status} · {formatDate(e.created_at)}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </>
  );
}

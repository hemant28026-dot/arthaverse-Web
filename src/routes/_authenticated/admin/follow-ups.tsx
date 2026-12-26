import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageTitle, StateBox } from "@/components/admin/shared";
import { supabase } from "@/integrations/supabase/client";
import { formatDate } from "@/lib/site";

export const Route = createFileRoute("/_authenticated/admin/follow-ups")({
  head: () => ({ meta: [{ title: "Follow-ups | Arthaverse Admin" }, { name: "description", content: "Pending and overdue follow-ups." }] }),
  component: FollowUps,
});

function FollowUps() {
  const qc = useQueryClient();
  const list = useQuery({
    queryKey: ["admin", "followups"],
    queryFn: async () => {
      const r = await supabase
        .from("follow_up_tasks")
        .select("id, description, due_date, completed_at, customer_enquiries(reference, full_name, mobile), loan_applications(reference, customer_name, mobile)")
        .is("completed_at", null)
        .order("due_date")
        .limit(300);
      if (r.error) throw new Error(r.error.message);
      return r.data;
    },
  });
  const done = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("follow_up_tasks").update({ completed_at: new Date().toISOString() }).eq("id", id);
      if (error) throw new Error("Could not mark as completed.");
    },
    onSuccess: () => { toast.success("Follow-up completed"); void qc.invalidateQueries({ queryKey: ["admin"] }); },
    onError: (e) => toast.error(e.message),
  });
  const today = new Date().toISOString().slice(0, 10);
  const rows = list.data ?? [];
  return (
    <>
      <PageTitle title="Follow-ups" intro="Add follow-ups from a lead or an application. Open ones are listed here, earliest first." />
      <StateBox loading={list.isLoading} error={list.isError} empty={list.data && rows.length === 0 ? "No open follow-ups." : false} onRetry={() => void list.refetch()} />
      <ul className="space-y-3">
        {rows.map((f) => {
          const who = f.customer_enquiries
            ? `${f.customer_enquiries.full_name} · ${f.customer_enquiries.reference} · ${f.customer_enquiries.mobile}`
            : f.loan_applications
              ? `${f.loan_applications.customer_name} · ${f.loan_applications.reference} · ${f.loan_applications.mobile}`
              : "General";
          const overdue = f.due_date < today;
          return (
            <li key={f.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4">
              <div>
                <p className="font-semibold">{f.description}</p>
                <p className="text-sm text-muted-foreground">{who}</p>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant={overdue ? "destructive" : f.due_date === today ? "default" : "secondary"}>{overdue ? "Overdue" : f.due_date === today ? "Due today" : "Upcoming"} · {formatDate(f.due_date)}</Badge>
                <Button variant="outline" disabled={done.isPending} onClick={() => done.mutate(f.id)}>Mark completed</Button>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}

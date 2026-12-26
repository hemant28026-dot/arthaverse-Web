import { createFileRoute, Link, Outlet, redirect } from "@tanstack/react-router";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/site/Logo";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/admin")({
  beforeLoad: async ({ context }) => {
    const [staff, admin] = await Promise.all([
      supabase.rpc("is_staff", { _user_id: context.user.id }),
      supabase.rpc("is_admin", { _user_id: context.user.id }),
    ]);
    if (staff.data !== true) throw redirect({ to: "/dashboard" });
    return { isAdmin: admin.data === true };
  },
  component: AdminLayout,
});

const NAV = [
  { to: "/admin", label: "Overview", exact: true },
  { to: "/admin/leads", label: "Leads & Enquiries", exact: false },
  { to: "/admin/applications", label: "Applications", exact: false },
  { to: "/admin/follow-ups", label: "Follow-ups", exact: false },
  { to: "/admin/content", label: "Website Content", exact: false },
  { to: "/admin/settings", label: "Business Settings", exact: false },
] as const;

function AdminLayout() {
  const { signOut } = useAuth();
  return (
    <div className="min-h-screen bg-secondary">
      <header className="bg-navy-deep text-primary-foreground">
        <div className="container-page flex h-[4.5rem] items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <Logo onDark />
            <span className="hidden rounded-full border border-gold/60 px-3 py-1 text-xs font-semibold tracking-widest text-gold uppercase sm:inline">Admin workspace</span>
          </div>
          <div className="flex items-center gap-2">
            <Button asChild variant="onDark" size="lg" className="px-4"><Link to="/">View website</Link></Button>
            <Button variant="onDark" size="lg" className="px-4" onClick={() => void signOut()} aria-label="Sign out"><LogOut aria-hidden /></Button>
          </div>
        </div>
        <nav aria-label="Admin" className="container-page flex gap-1 overflow-x-auto pb-2">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} activeOptions={{ exact: n.exact }} className="rounded-md px-3 py-2 text-[0.95rem] font-medium whitespace-nowrap text-primary-foreground/80 hover:bg-primary-foreground/10 data-[status=active]:bg-gold data-[status=active]:text-gold-foreground">
              {n.label}
            </Link>
          ))}
        </nav>
      </header>
      <main className="container-page py-8">
        <Outlet />
      </main>
    </div>
  );
}

import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PageTitle } from "@/components/admin/shared";
import { useSiteSettings } from "@/components/site/settings";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/admin/settings")({
  head: () => ({ meta: [{ title: "Business Settings | Arthaverse Admin" }, { name: "description", content: "Business contact details shown on the website." }] }),
  component: Settings,
});

const FIELDS = [
  { key: "phone", label: "Business phone number", help: "Shown on Call buttons, e.g. +91 98765 43210" },
  { key: "whatsapp", label: "WhatsApp number", help: "Digits with country code, e.g. 919876543210" },
  { key: "email", label: "Official email address", help: "" },
  { key: "representative", label: "Representative name", help: "" },
  { key: "working_hours", label: "Working hours", help: "e.g. Monday to Saturday, 10 am to 6 pm" },
  { key: "map_url", label: "Map link", help: "A https:// link to your location on a map" },
] as const;

function Settings() {
  const current = useSiteSettings();
  const router = useRouter();
  const { isAdmin } = Route.useRouteContext();
  const [form, setForm] = useState({
    phone: current.phone ?? "", whatsapp: current.whatsapp ?? "", email: current.email ?? "", representative: current.representative ?? "",
    working_hours: current.working_hours ?? "", map_url: current.map_url ?? "", address: current.address ?? "",
  });
  const save = useMutation({
    mutationFn: async () => {
      if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) throw new Error("Enter a valid email address.");
      if (form.map_url && !/^https:\/\/\S+$/.test(form.map_url.trim())) throw new Error("The map link must start with https://");
      if (form.whatsapp && form.whatsapp.replace(/\D/g, "").length < 10) throw new Error("Enter a valid WhatsApp number.");
      const clean = (value: string) => value.trim().slice(0, 300) || null;
      const values = {
        phone: clean(form.phone),
        whatsapp: clean(form.whatsapp),
        email: clean(form.email),
        representative: clean(form.representative),
        working_hours: clean(form.working_hours),
        map_url: clean(form.map_url),
        address: clean(form.address),
      };
      const r = await supabase.from("business_settings").update(values).eq("id", 1).select("id");
      if (r.error || r.data.length === 0) throw new Error("Only an owner or administrator can change these details.");
    },
    onSuccess: () => { toast.success("Business details saved"); void router.invalidate(); },
    onError: (e) => toast.error(e.message),
  });
  return (
    <>
      <PageTitle title="Business Settings" intro="Verified details appear on the public site when provided. Leave a field empty to hide it from visitors." />
      <form className="max-w-2xl space-y-4 rounded-xl border border-border bg-card p-6" onSubmit={(e: FormEvent) => { e.preventDefault(); save.mutate(); }}>
        {!isAdmin && <p role="note" className="rounded-lg bg-accent p-3 font-medium">You can view these details. Only an owner or administrator can change them.</p>}
        {FIELDS.map((f) => (
          <div key={f.key}>
            <Label htmlFor={`bs-${f.key}`}>{f.label}</Label>
            <Input id={`bs-${f.key}`} className="h-11" disabled={!isAdmin} value={form[f.key]} onChange={(e) => setForm((s) => ({ ...s, [f.key]: e.target.value }))} />
            {f.help && <p className="mt-1 text-sm text-muted-foreground">{f.help}</p>}
          </div>
        ))}
        <div>
          <Label htmlFor="bs-address">Office address</Label>
          <Textarea id="bs-address" disabled={!isAdmin} value={form.address} onChange={(e) => setForm((s) => ({ ...s, address: e.target.value }))} />
        </div>
        {isAdmin && <Button type="submit" variant="gold" size="lg" disabled={save.isPending}>{save.isPending ? "Saving…" : "Save details"}</Button>}
      </form>
    </>
  );
}

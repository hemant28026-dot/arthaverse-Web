import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/site/Logo";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: [{ title: "Set a new password | Arthaverse Financial Services" }, { name: "description", content: "Choose a new password for your Arthaverse customer account." }, { name: "robots", content: "noindex" }] }),
  component: ResetPassword,
});

function ResetPassword() {
  const navigate = useNavigate();
  const [state, setState] = useState<"checking" | "ready" | "invalid">("checking");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const isRecovery = window.location.hash.includes("type=recovery");
    let cancelled = false;
    const check = async () => {
      // The link signs the visitor in with a short-lived recovery session.
      for (let i = 0; i < 10 && !cancelled; i++) {
        const { data } = await supabase.auth.getSession();
        if (data.session) return setState("ready");
        await new Promise((r) => setTimeout(r, 300));
      }
      if (!cancelled) setState(isRecovery ? "ready" : "invalid");
    };
    void check();
    return () => {
      cancelled = true;
    };
  }, []);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (password.length < 8) return setError("Password must be at least 8 characters.");
    setBusy(true);
    const { error: err } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (err) return setError(err.message);
    await navigate({ to: "/dashboard", replace: true });
    return undefined;
  };

  return (
    <div className="flex min-h-screen flex-col items-center bg-secondary px-4 py-10">
      <Logo />
      <div className="mt-8 w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-elegant md:p-8">
        <h1 className="text-2xl font-semibold text-primary">Set a new password</h1>
        {state === "checking" && <p className="mt-4">Checking your reset link…</p>}
        {state === "invalid" && (
          <div className="mt-4 space-y-4">
            <p role="alert">This reset link is invalid or has expired. Please request a new one.</p>
            <Button asChild size="lg"><Link to="/auth">Back to sign in</Link></Button>
          </div>
        )}
        {state === "ready" && (
          <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
            <div>
              <Label htmlFor="rp-password">New password</Label>
              <Input id="rp-password" className="h-12 text-base" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            {error && <p role="alert" className="font-medium text-destructive">{error}</p>}
            <Button type="submit" variant="gold" size="xl" className="w-full" disabled={busy}>{busy ? "Saving…" : "Save new password"}</Button>
          </form>
        )}
      </div>
    </div>
  );
}

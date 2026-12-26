import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Loader2, MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Logo } from "@/components/site/Logo";
import { useAuth } from "@/hooks/use-auth";
import { lovable } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";
import { normaliseIndianMobile } from "@/lib/finance";
import { seo } from "@/lib/site";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [...seo("Customer Login", "Sign in or create your Arthaverse customer account to track enquiries and loan applications."), { name: "robots", content: "noindex" }],
  }),
  component: AuthPage,
});

function GoogleButton() {
  const [error, setError] = useState("");
  return (
    <>
      <button
        type="button"
        onClick={async () => {
          setError("");
          const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin + "/auth" });
          if (result.error) setError("Google sign-in did not complete. Please try again.");
        }}
        className="flex h-12 w-full items-center justify-center rounded-md border border-[#747775] bg-[#FFFFFF] pr-3 pl-3 text-sm leading-5 font-medium text-[#1F1F1F] hover:bg-[#F8F8F8]"
      >
        <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" className="mr-2.5">
          <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
          <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
          <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
          <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
        </svg>
        Continue with Google
      </button>
      {error && <p role="alert" className="mt-2 text-sm font-medium text-destructive">{error}</p>}
    </>
  );
}

function AuthPage() {
  const { user, ready } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "register" | "forgot">("signin");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [f, setF] = useState({ name: "", mobile: "", email: "", password: "" });
  const [agree, setAgree] = useState(false);

  useEffect(() => {
    if (ready && user) void navigate({ to: "/dashboard", replace: true });
  }, [ready, user, navigate]);

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF((s) => ({ ...s, [k]: e.target.value }));

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setError("");
    setNotice("");
    const email = f.email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError("Enter a valid email address.");
    setBusy(true);
    try {
      if (mode === "forgot") {
        const { error: err } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
        if (err) setError("We could not send the reset email. Please try again in a few minutes.");
        else setNotice("If an account exists for this email, a password reset link has been sent. Please check your inbox.");
      } else if (mode === "signin") {
        const { error: err } = await supabase.auth.signInWithPassword({ email, password: f.password });
        if (err) setError(err.message.toLowerCase().includes("confirm") ? "Please confirm your email first using the link we sent you." : "Incorrect email or password.");
      } else {
        const mobile = normaliseIndianMobile(f.mobile);
        if (f.name.trim().length < 2) return setError("Please enter your full name.");
        if (!mobile) return setError("Enter a valid 10-digit Indian mobile number.");
        if (f.password.length < 8) return setError("Password must be at least 8 characters.");
        if (!agree) return setError("Please accept the Terms and Privacy Policy to create an account.");
        const { data, error: err } = await supabase.auth.signUp({
          email,
          password: f.password,
          options: { emailRedirectTo: `${window.location.origin}/auth`, data: { full_name: f.name.trim(), phone: mobile } },
        });
        if (err) setError(err.message);
        else if (!data.session) setNotice("Almost done. We have sent a confirmation link to your email. Open it to activate your account, then sign in.");
      }
    } finally {
      setBusy(false);
    }
    return undefined;
  };

  const field = "h-12 text-base";
  return (
    <div className="flex min-h-screen flex-col items-center bg-secondary px-4 py-10">
      <Logo />
      <div className="mt-8 w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-elegant md:p-8">
        {mode === "forgot" ? (
          <h1 className="text-2xl font-semibold text-primary">Reset your password</h1>
        ) : (
          <Tabs value={mode} onValueChange={(m) => { setMode(m === "register" ? "register" : "signin"); setError(""); setNotice(""); }}>
            <TabsList className="grid h-12 w-full grid-cols-2">
              <TabsTrigger value="signin" className="h-10 text-base">Sign in</TabsTrigger>
              <TabsTrigger value="register" className="h-10 text-base">Create account</TabsTrigger>
            </TabsList>
            <TabsContent value="signin"><h1 className="mt-4 text-2xl font-semibold text-primary">Welcome back</h1></TabsContent>
            <TabsContent value="register"><h1 className="mt-4 text-2xl font-semibold text-primary">Create your customer account</h1></TabsContent>
          </Tabs>
        )}
        {notice ? (
          <div role="status" className="mt-6 flex gap-3 rounded-xl bg-accent/70 p-4">
            <MailCheck className="mt-0.5 size-6 shrink-0 text-success" aria-hidden />
            <p>{notice}</p>
          </div>
        ) : (
          <form onSubmit={onSubmit} noValidate className="mt-6 space-y-4">
            {mode === "register" && (
              <>
                <div><Label htmlFor="au-name">Full name</Label><Input id="au-name" className={field} autoComplete="name" value={f.name} onChange={set("name")} /></div>
                <div><Label htmlFor="au-mobile">Mobile number</Label><Input id="au-mobile" className={field} type="tel" inputMode="numeric" autoComplete="tel" value={f.mobile} onChange={set("mobile")} /></div>
              </>
            )}
            <div><Label htmlFor="au-email">Email address</Label><Input id="au-email" className={field} type="email" autoComplete="email" value={f.email} onChange={set("email")} /></div>
            {mode !== "forgot" && (
              <div>
                <Label htmlFor="au-password">Password</Label>
                <Input id="au-password" className={field} type="password" autoComplete={mode === "register" ? "new-password" : "current-password"} value={f.password} onChange={set("password")} />
                {mode === "register" && <p className="mt-1 text-sm text-muted-foreground">At least 8 characters.</p>}
              </div>
            )}
            {mode === "register" && (
              <div className="flex items-start gap-3">
                <Checkbox id="au-agree" className="mt-1 size-5" checked={agree} onCheckedChange={(v) => setAgree(v === true)} />
                <Label htmlFor="au-agree" className="text-[0.95rem] leading-relaxed font-normal">
                  I agree to the <Link to="/terms-and-conditions" className="font-semibold text-primary underline">Terms and Conditions</Link> and{" "}
                  <Link to="/privacy-policy" className="font-semibold text-primary underline">Privacy Policy</Link>.
                </Label>
              </div>
            )}
            {error && <p role="alert" className="rounded-lg bg-destructive/10 p-3 font-medium text-destructive">{error}</p>}
            <Button type="submit" variant="gold" size="xl" className="w-full" disabled={busy}>
              {busy && <Loader2 className="animate-spin" aria-hidden />}
              {mode === "signin" ? "Sign in" : mode === "register" ? "Create account" : "Send reset link"}
            </Button>
          </form>
        )}
        <div className="mt-4 text-center">
          {mode === "forgot" || notice ? (
            <button type="button" className="font-semibold text-primary hover:underline" onClick={() => { setMode("signin"); setNotice(""); setError(""); }}>Back to sign in</button>
          ) : mode === "signin" ? (
            <button type="button" className="font-semibold text-primary hover:underline" onClick={() => { setMode("forgot"); setError(""); }}>Forgot password?</button>
          ) : null}
        </div>
        {mode !== "forgot" && !notice && (
          <>
            <div className="my-5 flex items-center gap-3 text-sm text-muted-foreground"><span className="h-px flex-1 bg-border" />or<span className="h-px flex-1 bg-border" /></div>
            <GoogleButton />
          </>
        )}
      </div>
      <Link to="/" className="mt-6 font-semibold text-primary hover:underline">← Back to website</Link>
    </div>
  );
}

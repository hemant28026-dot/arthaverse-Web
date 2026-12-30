import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { submitEnquiry } from "@/lib/enquiry.functions";
import { loanEnquirySchema } from "@/lib/enquiry-schema";
import { EMPLOYMENT_TYPES, LOAN_TYPES } from "@/lib/site";

type Kind = "loan" | "credit_score";

interface Props {
  kind?: Kind;
  defaultLoanType?: string;
  sourcePage: string;
  title?: string;
}

const blank = {
  fullName: "",
  mobile: "",
  email: "",
  city: "",
  loanType: "",
  loanAmount: "",
  employmentType: "",
  monthlyIncome: "",
  message: "",
  website: "",
};

const toAmount = (v: string): number | null => {
  const t = v.replace(/[,\s₹]/g, "");
  if (!t) return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : -1;
};

export function EnquiryForm({ kind = "loan", defaultLoanType = "", sourcePage, title }: Props) {
  const [form, setForm] = useState({ ...blank, loanType: defaultLoanType });
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [reference, setReference] = useState<string | null>(null);
  const submit = useServerFn(submitEnquiry);
  const mutation = useMutation({ mutationFn: submit });
  const id = (name: string) => `${sourcePage}-${kind}-${name}`.replace(/[^a-z0-9-]/gi, "-");
  const set = (name: keyof typeof blank) => (value: string) => setForm((f) => ({ ...f, [name]: value }));

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (mutation.isPending) return;
    const parsed = loanEnquirySchema.safeParse({
      kind,
      fullName: form.fullName,
      mobile: form.mobile,
      email: form.email.trim(),
      city: form.city,
      loanType: form.loanType,
      loanAmount: toAmount(form.loanAmount),
      employmentType: form.employmentType,
      monthlyIncome: toAmount(form.monthlyIncome),
      message: form.message,
      consent,
      sourcePage,
      website: form.website,
    });
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        next[key] ??= issue.message;
      }
      setErrors(next);
      return;
    }
    setErrors({});
    mutation.mutate(
      { data: parsed.data },
      {
        onSuccess: (result) => {
          if (result.ok) {
            setReference(result.reference);
            setForm({ ...blank, loanType: defaultLoanType });
            setConsent(false);
          } else setErrors({ form: result.message });
        },
        onError: () => setErrors({ form: "We could not send your enquiry. Please check your connection and try again." }),
      },
    );
  };

  if (reference) {
    return (
      <div role="status" className="rounded-2xl border border-border bg-card p-8 text-center shadow-elegant">
        <CheckCircle2 className="mx-auto size-12 text-success" aria-hidden />
        <h3 className="mt-4 text-2xl font-semibold text-primary">Thank you for contacting Arthaverse Financial Services.</h3>
        <p className="mt-3 text-muted-foreground">
          Your enquiry has been received. Our team will review the details and contact you through the provided contact
          information.
        </p>
        <p className="mt-4 font-semibold">
          Your enquiry reference: <span className="text-primary">{reference}</span>
        </p>
        <Button className="mt-6" variant="outline" size="lg" onClick={() => setReference(null)}>
          Submit another enquiry
        </Button>
      </div>
    );
  }

  const err = (name: string) =>
    errors[name] ? (
      <p id={`${id(name)}-error`} className="mt-1 text-sm font-medium text-destructive">
        {errors[name]}
      </p>
    ) : null;
  const aria = (name: string) => (errors[name] ? { "aria-invalid": true, "aria-describedby": `${id(name)}-error` } : {});
  const req = (
    <span className="text-destructive" aria-hidden>
      {" "}
      *
    </span>
  );
  const field = "h-12 text-base bg-background";

  return (
    <form onSubmit={onSubmit} noValidate className="rounded-2xl border border-border bg-card p-4 shadow-elegant sm:p-6 md:p-8">
      <h3 className="text-2xl font-semibold text-primary">
        {title ?? (kind === "credit_score" ? "Request Credit Score Assistance" : "Submit an Enquiry")}
      </h3>
      <p className="mt-1 text-sm text-muted-foreground">
        Fields marked <span className="text-destructive">*</span> are required.
      </p>
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div>
          <Label htmlFor={id("fullName")}>Full name{req}</Label>
          <Input id={id("fullName")} className={field} autoComplete="name" value={form.fullName} onChange={(e) => set("fullName")(e.target.value)} {...aria("fullName")} />
          {err("fullName")}
        </div>
        <div>
          <Label htmlFor={id("mobile")}>Mobile number{req}</Label>
          <Input id={id("mobile")} className={field} type="tel" inputMode="numeric" autoComplete="tel" placeholder="10-digit mobile number" value={form.mobile} onChange={(e) => set("mobile")(e.target.value)} {...aria("mobile")} />
          {err("mobile")}
        </div>
        <div>
          <Label htmlFor={id("email")}>Email address (optional)</Label>
          <Input id={id("email")} className={field} type="email" autoComplete="email" value={form.email} onChange={(e) => set("email")(e.target.value)} {...aria("email")} />
          {err("email")}
        </div>
        <div>
          <Label htmlFor={id("city")}>City or location{req}</Label>
          <Input id={id("city")} className={field} autoComplete="address-level2" value={form.city} onChange={(e) => set("city")(e.target.value)} {...aria("city")} />
          {err("city")}
        </div>
        {kind === "loan" && (
          <>
            <div>
              <Label htmlFor={id("loanType")}>Preferred loan type{req}</Label>
              <Select value={form.loanType} onValueChange={set("loanType")}>
                <SelectTrigger id={id("loanType")} className={field} {...aria("loanType")}>
                  <SelectValue placeholder="Choose a loan type" />
                </SelectTrigger>
                <SelectContent>
                  {LOAN_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {err("loanType")}
            </div>
            <div>
              <Label htmlFor={id("loanAmount")}>Required loan amount (₹){req}</Label>
              <Input id={id("loanAmount")} className={field} inputMode="numeric" placeholder="e.g. 500000" value={form.loanAmount} onChange={(e) => set("loanAmount")(e.target.value)} {...aria("loanAmount")} />
              {err("loanAmount")}
            </div>
            <div>
              <Label htmlFor={id("employmentType")}>Employment type{req}</Label>
              <Select value={form.employmentType} onValueChange={set("employmentType")}>
                <SelectTrigger id={id("employmentType")} className={field} {...aria("employmentType")}>
                  <SelectValue placeholder="Choose employment type" />
                </SelectTrigger>
                <SelectContent>
                  {EMPLOYMENT_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {err("employmentType")}
            </div>
            <div>
              <Label htmlFor={id("monthlyIncome")}>Monthly income (₹, optional)</Label>
              <Input id={id("monthlyIncome")} className={field} inputMode="numeric" value={form.monthlyIncome} onChange={(e) => set("monthlyIncome")(e.target.value)} {...aria("monthlyIncome")} />
              {err("monthlyIncome")}
            </div>
          </>
        )}
        <div className="sm:col-span-2">
          <Label htmlFor={id("message")}>Message or query{kind === "loan" ? " (optional)" : ""}</Label>
          <Textarea id={id("message")} className="min-h-28 bg-background text-base" maxLength={1000} value={form.message} onChange={(e) => set("message")(e.target.value)} {...aria("message")} />
          {err("message")}
        </div>
        <div className="hidden" aria-hidden>
          <label>
            Website
            <input tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => set("website")(e.target.value)} />
          </label>
        </div>
        <div className="sm:col-span-2">
          <div className="flex items-start gap-3">
            <Checkbox id={id("consent")} className="mt-1 size-5" checked={consent} onCheckedChange={(v) => setConsent(v === true)} {...aria("consent")} />
            <Label htmlFor={id("consent")} className="text-[0.95rem] leading-relaxed font-normal">
              I agree that Arthaverse Financial Services may contact me by phone, WhatsApp or email about this enquiry and
              may use the details above to assist me. I understand that this is not a loan approval.{req}
            </Label>
          </div>
          {err("consent")}
        </div>
      </div>
      {errors["form"] && (
        <p role="alert" className="mt-5 rounded-lg border border-destructive/40 bg-destructive/10 p-3 font-medium text-destructive">
          {errors["form"]}
        </p>
      )}
      <Button type="submit" variant="gold" size="xl" className="mt-6 w-full sm:w-auto" disabled={mutation.isPending}>
        {mutation.isPending && <Loader2 className="animate-spin" aria-hidden />}
        {mutation.isPending ? "Sending…" : kind === "credit_score" ? "Request Assistance" : "Submit Enquiry"}
      </Button>
      <p className="mt-4 text-sm text-muted-foreground">
        Never share OTPs, passwords or PINs with anyone. We will never ask for them.
      </p>
    </form>
  );
}

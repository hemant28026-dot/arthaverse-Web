import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MAX_AMOUNT, MAX_RATE, calculateEmi, formatINR, formatIndianNumber, toMonths } from "@/lib/finance";

const DEFAULTS = { amount: "1000000", rate: "9", tenure: "10", unit: "years" as "years" | "months" };

function Donut({ principal, interest }: { principal: number; interest: number }) {
  const total = principal + interest;
  const share = total > 0 ? interest / total : 0;
  const c = 2 * Math.PI * 42;
  return (
    <svg viewBox="0 0 100 100" className="size-44" role="img" aria-label={`Principal ${Math.round((1 - share) * 100)} percent, interest ${Math.round(share * 100)} percent`}>
      <circle cx="50" cy="50" r="42" fill="none" strokeWidth="14" className="stroke-primary" />
      <circle
        cx="50"
        cy="50"
        r="42"
        fill="none"
        strokeWidth="14"
        className="stroke-gold transition-[stroke-dasharray] duration-300"
        strokeDasharray={`${share * c} ${c}`}
        transform="rotate(-90 50 50)"
      />
      <text x="50" y="47" textAnchor="middle" className="fill-muted-foreground text-[7px]">
        Interest
      </text>
      <text x="50" y="58" textAnchor="middle" className="fill-primary text-[10px] font-semibold">
        {Math.round(share * 100)}%
      </text>
    </svg>
  );
}

export function EmiCalculator({ compact = false }: { compact?: boolean }) {
  const [v, setV] = useState(DEFAULTS);
  const amount = Number(v.amount);
  const rate = Number(v.rate);
  const tenure = Number(v.tenure);
  const months = toMonths(tenure, v.unit);
  const result = v.amount === "" || v.rate === "" || v.tenure === "" ? null : calculateEmi(amount, rate, months);
  const maxTenure = v.unit === "years" ? 40 : 480;

  const problems: string[] = [];
  if (v.amount !== "" && !(amount > 0)) problems.push("Loan amount must be more than zero.");
  if (amount > MAX_AMOUNT) problems.push(`Loan amount cannot exceed ${formatINR(MAX_AMOUNT)}.`);
  if (v.rate !== "" && (rate < 0 || rate > MAX_RATE)) problems.push(`Interest rate must be between 0% and ${MAX_RATE}%.`);
  if (v.tenure !== "" && (months < 1 || tenure > maxTenure)) problems.push(`Tenure must be between 1 month and ${maxTenure} ${v.unit}.`);
  if ([v.amount, v.rate, v.tenure].some((x) => x === "")) problems.push("Please fill in all three values.");

  const num = (key: "amount" | "rate" | "tenure") => (e: React.ChangeEvent<HTMLInputElement>) =>
    setV((s) => ({ ...s, [key]: e.target.value }));

  return (
    <div className="grid gap-8 rounded-2xl border border-border bg-card p-6 shadow-elegant md:p-8 lg:grid-cols-2">
      <div className="space-y-7">
        <div>
          <div className="flex items-end justify-between gap-3">
            <Label htmlFor="emi-amount">Loan amount (₹)</Label>
            <Input id="emi-amount" type="number" min={0} max={MAX_AMOUNT} inputMode="numeric" className="h-11 w-44 text-right text-base" value={v.amount} onChange={num("amount")} />
          </div>
          <Slider className="mt-4" aria-label="Loan amount" min={0} max={MAX_AMOUNT} step={50000} value={[Math.min(Math.max(amount || 0, 0), MAX_AMOUNT)]} onValueChange={(x) => setV((s) => ({ ...s, amount: String(x[0] ?? 0) }))} />
          <p className="mt-1 text-sm text-muted-foreground">{amount > 0 ? formatINR(amount) : "—"}</p>
        </div>
        <div>
          <div className="flex items-end justify-between gap-3">
            <Label htmlFor="emi-rate">Annual interest rate (%)</Label>
            <Input id="emi-rate" type="number" min={0} max={MAX_RATE} step="0.05" inputMode="decimal" className="h-11 w-44 text-right text-base" value={v.rate} onChange={num("rate")} />
          </div>
          <Slider className="mt-4" aria-label="Annual interest rate" min={0} max={MAX_RATE} step={0.05} value={[Math.min(Math.max(rate || 0, 0), MAX_RATE)]} onValueChange={(x) => setV((s) => ({ ...s, rate: String(x[0] ?? 0) }))} />
        </div>
        <div>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <Label htmlFor="emi-tenure">Loan tenure</Label>
            <div className="flex items-center gap-2">
              <Input id="emi-tenure" type="number" min={1} max={maxTenure} inputMode="numeric" className="h-11 w-24 text-right text-base" value={v.tenure} onChange={num("tenure")} />
              <Tabs
                value={v.unit}
                onValueChange={(u) =>
                  setV((s) => {
                    const unit = u === "months" ? "months" : "years";
                    if (unit === s.unit || s.tenure === "") return { ...s, unit };
                    const t = Number(s.tenure);
                    return { ...s, unit, tenure: String(unit === "months" ? Math.round(t * 12) : Math.max(1, Math.round(t / 12))) };
                  })
                }
              >
                <TabsList>
                  <TabsTrigger value="years">Years</TabsTrigger>
                  <TabsTrigger value="months">Months</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </div>
          <Slider className="mt-4" aria-label="Loan tenure" min={1} max={maxTenure} step={1} value={[Math.min(Math.max(tenure || 1, 1), maxTenure)]} onValueChange={(x) => setV((s) => ({ ...s, tenure: String(x[0] ?? 1) }))} />
        </div>
        <Button variant="outline" size="lg" onClick={() => setV(DEFAULTS)}>
          <RotateCcw aria-hidden /> Reset
        </Button>
      </div>
      <div className="rounded-xl bg-secondary p-6" aria-live="polite">
        {result ? (
          <>
            <p className="text-sm font-semibold tracking-widest text-muted-foreground uppercase">Estimated monthly EMI</p>
            <p className="mt-1 font-display text-4xl font-semibold text-primary md:text-5xl" data-testid="emi-value">
              {formatINR(result.emi)}
            </p>
            <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row">
              <Donut principal={result.principal} interest={result.totalInterest} />
              <dl className="w-full space-y-3 text-[0.95rem]">
                <div className="flex items-center justify-between gap-3">
                  <dt className="flex items-center gap-2"><span className="size-3 rounded-sm bg-primary" aria-hidden />Principal amount</dt>
                  <dd className="font-semibold">{formatINR(result.principal)}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="flex items-center gap-2"><span className="size-3 rounded-sm bg-gold" aria-hidden />Total interest</dt>
                  <dd className="font-semibold" data-testid="emi-interest">{formatINR(result.totalInterest)}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt>Interest share of total repayment</dt>
                  <dd className="font-semibold">{result.totalPayable > 0 ? `${((result.totalInterest / result.totalPayable) * 100).toFixed(1)}%` : "0%"}</dd>
                </div>
                <div className="flex items-center justify-between gap-3 border-t border-border pt-3">
                  <dt>Total payment</dt>
                  <dd className="font-semibold text-primary">{formatINR(result.totalPayable)}</dd>
                </div>
                <div className="flex items-center justify-between gap-3 text-muted-foreground">
                  <dt>Number of instalments</dt>
                  <dd>{formatIndianNumber(result.months)} months</dd>
                </div>
              </dl>
            </div>
          </>
        ) : (
          <div role="alert">
            <p className="font-semibold text-destructive">We cannot calculate with these values.</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-[0.95rem]">
              {problems.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
        )}
        {!compact && (
          <p className="mt-6 text-sm text-muted-foreground">
            Assumptions: the annual interest rate is divided by 12 to get a monthly rate; interest is calculated on the
            reducing balance; and the same monthly EMI is paid for each instalment. Interest share is total interest divided
            by total payment. Fees, insurance, rate changes and lender-specific rounding are not included, so a lender’s
            schedule may differ.
          </p>
        )}
      </div>
    </div>
  );
}

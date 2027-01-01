import { useRef, useState, type ReactNode, type RefObject } from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatINR, formatIndianNumber } from "@/lib/finance";
import { MoneyInput, parseMoneyInput } from "@/components/site/MoneyInput";

function NumberField({
  id,
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  unit = "₹",
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  min: number;
  max: number;
  step?: number;
  unit?: string;
}) {
  const money = unit !== "years" && !unit.includes("%");
  const numericValue = parseMoneyInput(value) || 0;
  const rangeValue = Math.min(max, Math.max(0, numericValue));
  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="text-primary">{label}</Label>
      <div className="relative">
        {unit === "₹" && <span aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-muted-foreground">₹</span>}
        {money ? <MoneyInput id={id} min={0} max={max} step={step} value={value} onChange={onChange} className="h-12 border-primary/15 bg-white pl-8 text-base" /> : <Input
          id={id}
          type="number"
          inputMode="decimal"
          min={0}
          max={max}
          step={step}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={`h-12 border-primary/15 bg-white text-base ${unit === "₹" ? "pl-8" : ""}`}
        />}
        {unit !== "₹" && <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm text-muted-foreground">{unit}</span>}
      </div>
      <input
        aria-label={`${label} slider`}
        type="range"
        min={0}
        max={max}
        step={step}
        value={rangeValue}
        onChange={(event) => onChange(money ? formatIndianNumber(Number(event.target.value)) : event.target.value)}
        className="h-2 w-full cursor-pointer accent-[#bd9748]"
      />
    </div>
  );
}

function Metric({ title, value, detail }: { title: string; value: string; detail: string }) {
  return (
    <div className="rounded-2xl border border-[#d8c58f]/70 bg-white p-4 shadow-sm sm:p-5">
      <p className="text-sm font-medium text-muted-foreground">{title}</p>
      <p className="mt-2 break-words font-display text-2xl font-semibold text-primary sm:text-3xl">{value}</p>
      <p className="mt-1 text-sm text-muted-foreground">{detail}</p>
    </div>
  );
}

function CompareBars({
  title,
  firstLabel,
  firstValue,
  secondLabel,
  secondValue,
  firstText,
  secondText,
}: {
  title: string;
  firstLabel: string;
  firstValue: number;
  secondLabel: string;
  secondValue: number;
  firstText: string;
  secondText: string;
}) {
  const max = Math.max(firstValue, secondValue, 1);
  return (
    <div className="rounded-2xl bg-primary p-5 text-primary-foreground sm:p-6">
      <h3 className="font-semibold text-[#e5c56d]">{title}</h3>
      <div className="mt-5 space-y-4" role="img" aria-label={`${firstLabel}: ${firstText}. ${secondLabel}: ${secondText}.`}>
        {[{ label: firstLabel, value: firstValue, text: firstText, color: "bg-[#b8c6d7]" }, { label: secondLabel, value: secondValue, text: secondText, color: "bg-[#e5c56d]" }].map((bar) => (
          <div key={bar.label}>
            <div className="mb-1 flex items-center justify-between gap-3 text-sm">
              <span>{bar.label}</span><span className="font-semibold">{bar.text}</span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-white/15">
              <div className={`h-full rounded-full ${bar.color} transition-[width] duration-500`} style={{ width: `${bar.value === 0 ? 0 : Math.max(3, (bar.value / max) * 100)}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function CalculatorFrame({
  children,
  result,
  onReset,
  onCalculate,
}: {
  children: ReactNode;
  result: ReactNode;
  onReset: () => void;
  onCalculate: () => void;
}) {
  return (
    <div className="grid gap-7 rounded-3xl border border-[#d8c58f] bg-[#fbf7ed] p-4 shadow-elegant sm:p-6 lg:grid-cols-[1.05fr_0.95fr] lg:p-8">
      <div>
        <div className="grid gap-5 sm:grid-cols-2">{children}</div>
        <div className="mt-7 flex flex-wrap gap-3">
          <Button variant="gold" size="lg" onClick={onCalculate}>Calculate</Button>
          <Button variant="outline" size="lg" onClick={onReset}><RotateCcw aria-hidden /> Reset</Button>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-muted-foreground">Your estimate updates as you change an input. Use Calculate to move to the result summary.</p>
      </div>
      {result}
    </div>
  );
}

function ResultPanel({ children, resultRef }: { children: ReactNode; resultRef: RefObject<HTMLDivElement | null> }) {
  return <div ref={resultRef} tabIndex={-1} aria-live="polite" className="scroll-mt-6 space-y-5 rounded-2xl bg-[#f2ead7] p-4 outline-none focus-visible:ring-2 focus-visible:ring-[#bd9748] sm:p-5">{children}</div>;
}

const AFFORDABILITY_DEFAULTS = { income: "1,20,000", emis: "15,000", expenses: "45,000", rate: "9", years: "15" };

export function LoanAffordabilityCalculator() {
  const [v, setV] = useState(AFFORDABILITY_DEFAULTS);
  const resultRef = useRef<HTMLDivElement>(null);
  const set = (key: keyof typeof AFFORDABILITY_DEFAULTS) => (value: string) => setV((current) => ({ ...current, [key]: value }));
  const values = Object.fromEntries(Object.entries(v).map(([key, value]) => [key, parseMoneyInput(value)])) as Record<keyof typeof AFFORDABILITY_DEFAULTS, number>;
  const resetState = Object.values(v).every((value) => value === "0");
  const valid = resetState || (Object.values(v).every((value) => value.trim() !== "" && Number.isFinite(parseMoneyInput(value))) &&
    values.income >= 10_000 && values.income <= 1_000_000 && values.emis >= 0 && values.expenses >= 0 &&
    values.emis <= 500_000 && values.expenses <= 500_000 && values.rate >= 0 && values.rate <= 50 && values.years >= 1 && values.years <= 40);
  const months = Math.round(values.years * 12);
  const affordableEmi = valid && !resetState ? Math.max(0, Math.min(values.income * 0.5 - values.emis, values.income - values.expenses - values.emis)) : 0;
  const monthlyRate = values.rate / 1200;
  const growth = Math.pow(1 + monthlyRate, months);
  const affordableAmount = !valid || resetState || affordableEmi <= 0
    ? 0
    : monthlyRate === 0 || growth === 1
      ? affordableEmi * months
      : affordableEmi * (1 - Math.pow(1 + monthlyRate, -months)) / monthlyRate;
  const expenses = valid && !resetState ? values.expenses : 0;
  const existingEmis = valid && !resetState ? values.emis : 0;
  const leftover = valid && !resetState ? Math.max(0, values.income - expenses - existingEmis - affordableEmi) : 0;

  return (
    <CalculatorFrame onReset={() => setV({ income: "0", emis: "0", expenses: "0", rate: "0", years: "0" })} onCalculate={() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" })} result={
      <ResultPanel resultRef={resultRef}>
        {valid ? <>
          <div className="grid gap-3 sm:grid-cols-2">
            <Metric title="Estimated affordable loan" value={formatINR(affordableAmount)} detail="Based on your monthly budget and selected tenure" />
            <Metric title="Estimated EMI headroom" value={formatINR(affordableEmi)} detail="Illustrative maximum new monthly EMI" />
          </div>
          <div className="rounded-2xl border border-primary/10 bg-white p-4">
            <h3 className="font-semibold text-primary">Monthly budget after expenses</h3>
            <div className="mt-4 space-y-3 text-sm">
              {[{ label: "Monthly expenses", amount: expenses, color: "bg-[#bd9748]" }, { label: "Existing EMIs", amount: existingEmis, color: "bg-primary" }, { label: "Potential new EMI", amount: affordableEmi, color: "bg-[#7b9a85]" }, { label: "Remaining buffer", amount: leftover, color: "bg-[#d8c58f]" }].map((part) => (
                <div key={part.label}>
                  <div className="mb-1 flex justify-between gap-3"><span>{part.label}</span><strong>{formatINR(part.amount)}</strong></div>
                  <div className="h-2 overflow-hidden rounded-full bg-secondary"><div className={`h-full rounded-full ${part.color}`} style={{ width: `${values.income > 0 ? Math.max(0, Math.min(100, (part.amount / values.income) * 100)) : 0}%` }} /></div>
                </div>
              ))}
            </div>
          </div>
        </> : <p role="alert" className="rounded-xl bg-white p-5 font-medium text-destructive">Enter a monthly income above zero, non-negative expenses and EMIs, a rate from 0% to 50%, and a tenure from 1 to 40 years.</p>}
        <p className="text-xs leading-relaxed text-muted-foreground">Illustration assumes total monthly EMIs do not exceed 50% of gross income and also do not exceed the amount remaining after stated expenses. It does not account for lender policy, taxes, dependants or other financial commitments.</p>
      </ResultPanel>
    }>
      <NumberField id="aff-income" label="Monthly income" value={v.income} onChange={set("income")} min={10000} max={1_000_000} step={5000} />
      <NumberField id="aff-emis" label="Existing monthly EMIs" value={v.emis} onChange={set("emis")} min={0} max={500_000} step={1000} />
      <NumberField id="aff-expenses" label="Monthly expenses" value={v.expenses} onChange={set("expenses")} min={0} max={500_000} step={1000} />
      <NumberField id="aff-rate" label="Interest rate" value={v.rate} onChange={set("rate")} min={0} max={50} step={0.1} unit="% p.a." />
      <NumberField id="aff-years" label="Loan tenure" value={v.years} onChange={set("years")} min={1} max={40} unit="years" />
    </CalculatorFrame>
  );
}

const TRANSFER_DEFAULTS = { principal: "25,00,000", currentRate: "11", newRate: "9.25", years: "8", charges: "25,000" };

export function BalanceTransferAnalyzer() {
  const [v, setV] = useState(TRANSFER_DEFAULTS);
  const resultRef = useRef<HTMLDivElement>(null);
  const set = (key: keyof typeof TRANSFER_DEFAULTS) => (value: string) => setV((current) => ({ ...current, [key]: value }));
  const values = Object.fromEntries(Object.entries(v).map(([key, value]) => [key, parseMoneyInput(value)])) as Record<keyof typeof TRANSFER_DEFAULTS, number>;
  const resetState = Object.values(v).every((value) => value === "0");
  const valid = resetState || (Object.values(v).every((value) => value.trim() !== "" && Number.isFinite(parseMoneyInput(value))) &&
    values.principal >= 10_000 && values.principal <= 100_000_000 && values.currentRate >= 0 && values.currentRate <= 50 &&
    values.newRate >= 0 && values.newRate <= 50 && values.years >= 1 && values.years <= 40 && values.charges >= 0 && values.charges <= values.principal);
  const months = Math.round(values.years * 12);
  const payment = (ratePct: number) => {
    const rate = ratePct / 1200;
    const growth = Math.pow(1 + rate, months);
    return rate === 0 || growth === 1 ? values.principal / months : values.principal * rate * growth / (growth - 1);
  };
  const currentEmi = valid && !resetState ? payment(values.currentRate) : 0;
  const newEmi = valid && !resetState ? payment(values.newRate) : 0;
  const currentCost = currentEmi * months;
  const newCost = newEmi * months + values.charges;
  const netSavings = currentCost - newCost;
  const monthlySaving = currentEmi - newEmi;
  const breakEvenMonths = values.charges === 0 ? 0 : monthlySaving > 0 ? Math.ceil(values.charges / monthlySaving) : null;
  const breakEvenText = resetState ? "0 months" : breakEvenMonths === null ? "Not reached" : breakEvenMonths === 0 ? "Immediate" : breakEvenMonths > months ? "Beyond tenure" : `${breakEvenMonths} months`;

  return (
    <CalculatorFrame onReset={() => setV({ principal: "0", currentRate: "0", newRate: "0", years: "0", charges: "0" })} onCalculate={() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" })} result={
      <ResultPanel resultRef={resultRef}>
        {valid ? <>
          <div className="grid gap-3 sm:grid-cols-2">
            <Metric title={netSavings >= 0 ? "Estimated net savings" : "Estimated additional cost"} value={formatINR(Math.abs(netSavings))} detail="Transfer charges included" />
            <Metric title="Break-even period" value={breakEvenText} detail={breakEvenMonths !== null && breakEvenMonths <= months ? "Estimated time to recover transfer charges" : "Monthly EMI savings do not recover fees in the selected tenure"} />
            <Metric title="Current estimated EMI" value={formatINR(currentEmi)} detail="At your existing interest rate" />
            <Metric title="Proposed estimated EMI" value={formatINR(newEmi)} detail="At the proposed new interest rate" />
          </div>
          <CompareBars title="Remaining repayment cost" firstLabel="Continue existing loan" firstValue={currentCost} secondLabel="Transfer, including charges" secondValue={newCost} firstText={formatINR(currentCost)} secondText={formatINR(newCost)} />
        </> : <p role="alert" className="rounded-xl bg-white p-5 font-medium text-destructive">Enter an outstanding principal above zero, rates from 0% to 50%, a remaining tenure from 1 to 40 years, and valid non-negative transfer charges.</p>}
        <p className="text-xs leading-relaxed text-muted-foreground">Compares two reducing-balance EMIs on the same outstanding principal and remaining tenure. Charges are entered as a one-time amount. Taxes, insurance, foreclosure fees, rate resets and lender-specific terms are not included unless entered in transfer charges.</p>
      </ResultPanel>
    }>
      <NumberField id="bt-principal" label="Outstanding principal" value={v.principal} onChange={set("principal")} min={10000} max={100_000_000} step={50000} />
      <NumberField id="bt-current-rate" label="Existing interest rate" value={v.currentRate} onChange={set("currentRate")} min={0} max={50} step={0.1} unit="% p.a." />
      <NumberField id="bt-new-rate" label="Proposed new interest rate" value={v.newRate} onChange={set("newRate")} min={0} max={50} step={0.1} unit="% p.a." />
      <NumberField id="bt-years" label="Remaining tenure" value={v.years} onChange={set("years")} min={1} max={40} unit="years" />
      <NumberField id="bt-charges" label="Transfer charges" value={v.charges} onChange={set("charges")} min={0} max={500_000} step={1000} />
    </CalculatorFrame>
  );
}

const PREPAY_DEFAULTS = { principal: "20,00,000", rate: "9.5", years: "15", lumpSum: "1,50,000", extra: "5,000" };

function simulateRepayment(principal: number, ratePct: number, emi: number, lumpSum = 0, extra = 0) {
  const rate = ratePct / 1200;
  let balance = Math.max(0, principal - lumpSum);
  let interest = 0;
  let elapsed = 0;
  let balanceAfterYear = balance;
  while (balance > 0.01 && elapsed < 600) {
    const monthInterest = balance * rate;
    const due = balance + monthInterest;
    const payment = Math.min(due, emi + extra);
    interest += monthInterest;
    balance = Math.max(0, due - payment);
    elapsed += 1;
    if (elapsed === 12) balanceAfterYear = balance;
  }
  if (elapsed < 12) balanceAfterYear = 0;
  return { interest, months: elapsed, balanceAfterYear };
}

export function PrepaymentCalculator() {
  const [v, setV] = useState(PREPAY_DEFAULTS);
  const resultRef = useRef<HTMLDivElement>(null);
  const set = (key: keyof typeof PREPAY_DEFAULTS) => (value: string) => setV((current) => ({ ...current, [key]: value }));
  const values = Object.fromEntries(Object.entries(v).map(([key, value]) => [key, parseMoneyInput(value)])) as Record<keyof typeof PREPAY_DEFAULTS, number>;
  const resetState = Object.values(v).every((value) => value === "0");
  const valid = resetState || (Object.values(v).every((value) => value.trim() !== "" && Number.isFinite(parseMoneyInput(value))) &&
    values.principal >= 10_000 && values.principal <= 100_000_000 && values.rate >= 0 && values.rate <= 50 &&
    values.years >= 1 && values.years <= 40 && values.lumpSum >= 0 && values.lumpSum <= Math.min(50_000_000, values.principal) &&
    values.extra >= 0 && values.extra <= 1_000_000);
  const months = Math.round(values.years * 12);
  const rate = values.rate / 1200;
  const growth = Math.pow(1 + rate, months);
  const emi = !valid || resetState ? 0 : rate === 0 || growth === 1 ? values.principal / months : values.principal * rate * growth / (growth - 1);
  const baseline = valid ? simulateRepayment(values.principal, values.rate, emi) : { interest: 0, months: 0, balanceAfterYear: 0 };
  const accelerated = valid ? simulateRepayment(values.principal, values.rate, emi, values.lumpSum, values.extra) : baseline;
  const interestSaved = baseline.interest - accelerated.interest;
  const monthsSaved = Math.max(0, baseline.months - accelerated.months);

  return (
    <CalculatorFrame onReset={() => setV({ principal: "0", rate: "0", years: "0", lumpSum: "0", extra: "0" })} onCalculate={() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" })} result={
      <ResultPanel resultRef={resultRef}>
        {valid ? <>
          <div className="grid gap-3 sm:grid-cols-2">
            <Metric title="Estimated interest saved" value={formatINR(interestSaved)} detail="Compared with scheduled payments only" />
            <Metric title="Tenure reduced by" value={`${monthsSaved} months`} detail={`${Math.floor(monthsSaved / 12)} years and ${monthsSaved % 12} months sooner`} />
            <Metric title="Balance after one year" value={formatINR(accelerated.balanceAfterYear)} detail={`Without prepayment: ${formatINR(baseline.balanceAfterYear)}`} />
            <Metric title="New estimated payoff time" value={`${accelerated.months} months`} detail={`Original estimate: ${baseline.months} months`} />
          </div>
          <CompareBars title="Total interest over the repayment period" firstLabel="Scheduled payments" firstValue={baseline.interest} secondLabel="With prepayments" secondValue={accelerated.interest} firstText={formatINR(baseline.interest)} secondText={formatINR(accelerated.interest)} />
        </> : <p role="alert" className="rounded-xl bg-white p-5 font-medium text-destructive">Enter a principal above zero, rate from 0% to 50%, tenure from 1 to 40 years, a lump sum below the principal, and a valid monthly extra payment.</p>}
        <p className="text-xs leading-relaxed text-muted-foreground">Assumes the lump sum is paid immediately, monthly extra payments begin with the next instalment, the original EMI stays constant and prepayments reduce tenure. Prepayment penalties, taxes and lender rules are not included.</p>
      </ResultPanel>
    }>
      <NumberField id="pre-principal" label="Outstanding principal" value={v.principal} onChange={set("principal")} min={10000} max={100_000_000} step={50000} />
      <NumberField id="pre-rate" label="Interest rate" value={v.rate} onChange={set("rate")} min={0} max={50} step={0.1} unit="% p.a." />
      <NumberField id="pre-years" label="Remaining tenure" value={v.years} onChange={set("years")} min={1} max={40} unit="years" />
      <NumberField id="pre-lump" label="Lump-sum prepayment" value={v.lumpSum} onChange={set("lumpSum")} min={0} max={50_000_000} step={10000} />
      <NumberField id="pre-extra" label="Monthly extra payment" value={v.extra} onChange={set("extra")} min={0} max={1_000_000} step={1000} />
    </CalculatorFrame>
  );
}

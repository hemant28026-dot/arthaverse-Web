import { useLayoutEffect, useRef, useState, type ChangeEvent } from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { calculateEmi, formatINR, formatIndianNumber, toMonths } from "@/lib/finance";

const DEFAULTS = { amount: "10,00,000", rate: "9", tenure: "10", unit: "years" as "years" | "months" };
const AMOUNT_MIN = 50_000;
const AMOUNT_MAX = 10_000_000;
const AMOUNT_STEP = 50_000;
const RATE_MIN = 5;
const RATE_MAX = 20;
const RATE_STEP = 0.1;

const COPY = {
  en: {
    chooseLanguage: "Choose language",
    amount: "Loan amount (₹)",
    tenure: "Loan tenure",
    rate: "Interest rate",
    years: "Years",
    months: "Months",
    year: "year",
    yearsUnit: "years",
    month: "month",
    monthsUnit: "months",
    reset: "Reset",
    monthlyEmi: "Estimated monthly EMI",
    interest: "Interest",
    principal: "Principal amount",
    totalInterest: "Total interest",
    interestShare: "Interest share of total repayment",
    totalPayment: "Total payment",
    instalments: "Number of instalments",
    assumptions: "Assumptions: the annual interest rate is divided by 12 to get a monthly rate; interest is calculated on the reducing balance; and the same monthly EMI is paid for each instalment. Interest share is total interest divided by total payment. Fees, insurance, rate changes and lender-specific rounding are not included, so a lender’s schedule may differ.",
    invalidValues: "We cannot calculate with these values.",
    amountMinimum: `Loan amount must be at least ${formatINR(AMOUNT_MIN)}.`,
    amountMaximum: `Loan amount cannot exceed ${formatINR(AMOUNT_MAX)}.`,
    rateRange: "Interest rate must be between 5% and 20%.",
    tenureRange: (min: number, max: number, unit: string) => `Tenure must be between ${min} and ${max} ${unit}.`,
    fillValues: "Please fill in all three values.",
    amountSlider: "Loan amount",
    tenureSlider: "Loan tenure",
    rateSlider: "Interest rate",
  },
  mr: {
    chooseLanguage: "भाषा निवडा",
    amount: "कर्जाची रक्कम (₹)",
    tenure: "कर्जाचा कालावधी",
    rate: "व्याजदर",
    years: "वर्षे",
    months: "महिने",
    year: "वर्ष",
    yearsUnit: "वर्षे",
    month: "महिना",
    monthsUnit: "महिने",
    reset: "रीसेट करा",
    monthlyEmi: "अंदाजित मासिक EMI",
    interest: "व्याज",
    principal: "मुद्दल रक्कम",
    totalInterest: "एकूण व्याज",
    interestShare: "एकूण परतफेडीतील व्याजाचा हिस्सा",
    totalPayment: "एकूण देय रक्कम",
    instalments: "हप्त्यांची संख्या",
    assumptions: "गृहीतके: वार्षिक व्याजदराला १२ ने भागून मासिक दर काढला आहे. घटत्या मुद्दलावर व्याज मोजले आहे आणि प्रत्येक हप्त्यात समान मासिक EMI भरली आहे. एकूण परतफेडीतील व्याजाचा हिस्सा म्हणजे एकूण व्याज भागिले एकूण देय रक्कम. शुल्क, विमा, दरातील बदल आणि कर्जदात्यानुसार होणारी राउंडिंग यात समाविष्ट नाही; त्यामुळे कर्जदात्याचे वेळापत्रक वेगळे असू शकते.",
    invalidValues: "या मूल्यांवर गणना करता येत नाही.",
    amountMinimum: `कर्जाची रक्कम किमान ${formatINR(AMOUNT_MIN)} असावी.`,
    amountMaximum: `कर्जाची रक्कम ${formatINR(AMOUNT_MAX)} पेक्षा जास्त असू शकत नाही.`,
    rateRange: "व्याजदर ५% ते २०% दरम्यान असावा.",
    tenureRange: (min: number, max: number, unit: string) => `कालावधी ${min} ते ${max} ${unit} असावा.`,
    fillValues: "कृपया तिन्ही मूल्ये भरा.",
    amountSlider: "कर्जाची रक्कम",
    tenureSlider: "कर्जाचा कालावधी",
    rateSlider: "व्याजदर",
  },
} as const;

function Donut({ principal, interest, principalLabel, interestLabel, empty = false }: { principal: number; interest: number; principalLabel: string; interestLabel: string; empty?: boolean }) {
  const total = principal + interest;
  const share = total > 0 ? interest / total : 0;
  const c = 2 * Math.PI * 42;
  return (
    <svg viewBox="0 0 100 100" className="size-44" role="img" aria-label={`${principalLabel} ${Math.round((1 - share) * 100)} percent, ${interestLabel} ${Math.round(share * 100)} percent`}>
      <circle cx="50" cy="50" r="42" fill="none" strokeWidth="14" className={empty ? "stroke-border" : "stroke-primary"} />
      {!empty && <circle
        cx="50"
        cy="50"
        r="42"
        fill="none"
        strokeWidth="14"
        className="stroke-gold transition-[stroke-dasharray] duration-300"
        strokeDasharray={`${share * c} ${c}`}
        transform="rotate(-90 50 50)"
      />}
      <text x="50" y="47" textAnchor="middle" className="fill-muted-foreground text-[7px]">
        {interestLabel}
      </text>
      <text x="50" y="58" textAnchor="middle" className="fill-primary text-[10px] font-semibold">
        {Math.round(share * 100)}%
      </text>
    </svg>
  );
}

export function EmiCalculator({ compact = false }: { compact?: boolean }) {
  const [v, setV] = useState(DEFAULTS);
  const amountInputRef = useRef<HTMLInputElement>(null);
  const pendingCaret = useRef<number | null>(null);
  const numericAmount = Number(v.amount.replace(/,/g, ""));
  useLayoutEffect(() => {
    if (pendingCaret.current === null || !amountInputRef.current) return;
    const digitCount = pendingCaret.current;
    let seen = 0;
    let position = 0;
    while (position < v.amount.length && seen < digitCount) {
      if (/\d/.test(v.amount.charAt(position))) seen++;
      position++;
    }
    amountInputRef.current.setSelectionRange(position, position);
    pendingCaret.current = null;
  }, [v.amount]);
  const [language, setLanguage] = useState<"en" | "mr">("en");
  const copy = COPY[language];
  const amount = numericAmount;
  const rate = Number(v.rate);
  const tenure = Number(v.tenure);
  const months = toMonths(tenure, v.unit);
  const maxTenure = v.unit === "years" ? 30 : 360;
  const minTenure = 0;
  const zeroState = amount === 0 || rate === 0 || tenure === 0;

  const problems: string[] = [];
  if (v.amount !== "" && amount !== 0 && amount < AMOUNT_MIN) problems.push(copy.amountMinimum);
  if (amount > AMOUNT_MAX) problems.push(copy.amountMaximum);
  if (v.rate !== "" && rate !== 0 && (rate < RATE_MIN || rate > RATE_MAX)) problems.push(copy.rateRange);
  if (v.tenure !== "" && tenure !== 0 && (months < 12 || months > 360)) {
    problems.push(copy.tenureRange(minTenure, maxTenure, v.unit === "years" ? copy.yearsUnit : copy.monthsUnit));
  }
  if ([v.amount, v.rate, v.tenure].some((x) => x === "")) problems.push(copy.fillValues);

  const isValid = problems.length === 0;
  const result = zeroState && isValid
    ? { emi: 0, totalInterest: 0, totalPayable: 0, principal: 0, months: 0 }
    : isValid ? calculateEmi(amount, rate, months) : null;
  const sliderAmount = Math.min(Math.max(amount, 0), AMOUNT_MAX);
  const sliderRate = Math.min(Math.max(rate, 0), RATE_MAX);
  const sliderTenure = Math.min(Math.max(tenure, 0), maxTenure);
  const num = (key: "amount" | "rate" | "tenure") => (e: ChangeEvent<HTMLInputElement>) =>
    setV((s) => ({ ...s, [key]: e.target.value }));
  const changeAmount = (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.currentTarget;
    const digitsBeforeCaret = input.value.slice(0, input.selectionStart ?? input.value.length).replace(/\D/g, "").length;
    const digits = input.value.replace(/\D/g, "");
    const formatted = digits ? formatIndianNumber(Number(digits)) : "";
    pendingCaret.current = digitsBeforeCaret;
    setV((s) => ({ ...s, amount: formatted }));
  };
  const blurAmount = () => {
    if (!v.amount || numericAmount === 0) return;
    const clamped = Math.min(Math.max(numericAmount, AMOUNT_MIN), AMOUNT_MAX);
    setV((s) => ({ ...s, amount: formatIndianNumber(clamped) }));
  };

  return (
    <div lang={language === "mr" ? "mr" : "en"} className="rounded-2xl border border-border bg-card p-4 shadow-elegant sm:p-6 md:p-8">
      <style>{`.emi-slider>span:first-child{height:8px;background:var(--color-border)}.emi-slider>span:first-child>span{background:var(--color-primary)}.emi-slider>[role=slider]{box-sizing:border-box;width:44px;height:44px;border:6px solid var(--color-primary);border-radius:9999px;background:#fff;box-shadow:0 1px 5px rgba(0,0,0,.18)}.emi-slider>[role=slider]:focus-visible{outline:2px solid var(--color-ring);outline-offset:3px}`}</style>
      <div role="group" aria-label={copy.chooseLanguage} className="mb-5 flex justify-end gap-2">
        <button type="button" aria-pressed={language === "en"} onClick={() => setLanguage("en")} className={`min-h-11 rounded-full border px-4 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${language === "en" ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground"}`}>
          EN
        </button>
        <button type="button" aria-pressed={language === "mr"} onClick={() => setLanguage("mr")} className={`min-h-11 rounded-full border px-4 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${language === "mr" ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground"}`}>
          मराठी
        </button>
      </div>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        <div className="space-y-6">
          <div>
            <div className="flex items-center justify-between gap-3">
              <Label htmlFor="emi-amount" className="min-w-0 flex-1">{copy.amount}</Label>
              <Input ref={amountInputRef} id="emi-amount" type="text" inputMode="numeric" className="h-11 min-h-11 w-36 max-w-[48%] shrink-0 text-right text-base" value={v.amount} onChange={changeAmount} onBlur={blurAmount} />
            </div>
            <Slider className="emi-slider mt-3 h-11" aria-label={copy.amountSlider} min={0} max={AMOUNT_MAX} step={AMOUNT_STEP} value={[sliderAmount]} onValueChange={(x) => setV((s) => ({ ...s, amount: formatIndianNumber(x[0] ?? 0) }))} />
            <div className="mt-1 flex justify-between text-sm text-muted-foreground">
              <span>{formatINR(0)}</span>
              <span>{formatINR(AMOUNT_MAX)}</span>
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between gap-3">
              <Label htmlFor="emi-tenure" className="min-w-0 flex-1">{copy.tenure}</Label>
              <div className="flex shrink-0 items-center gap-2">
                <Tabs
                  value={v.unit}
                  onValueChange={(u) =>
                    setV((s) => {
                      const unit = u === "months" ? "months" : "years";
                      if (unit === s.unit || s.tenure === "") return { ...s, unit };
                      const t = Number(s.tenure);
                      return { ...s, unit, tenure: String(t === 0 ? 0 : unit === "months" ? Math.round(t * 12) : Math.max(1, Math.round(t / 12))) };
                    })
                  }
                >
                  <TabsList className="h-11 min-h-11">
                    <TabsTrigger className="min-h-11 px-2.5 text-xs sm:text-sm" value="years">{copy.years}</TabsTrigger>
                    <TabsTrigger className="min-h-11 px-2.5 text-xs sm:text-sm" value="months">{copy.months}</TabsTrigger>
                  </TabsList>
                </Tabs>
                <Input id="emi-tenure" type="number" min={0} max={maxTenure} step={1} inputMode="numeric" className="h-11 min-h-11 w-16 shrink-0 text-right text-base" value={v.tenure} onChange={num("tenure")} />
              </div>
            </div>
            <Slider className="emi-slider mt-3 h-11" aria-label={copy.tenureSlider} min={0} max={maxTenure} step={1} value={[sliderTenure]} onValueChange={(x) => setV((s) => ({ ...s, tenure: String(x[0] ?? 0) }))} />
            <div className="mt-1 flex justify-between text-sm text-muted-foreground">
              <span>{minTenure} {v.unit === "years" ? copy.year : copy.month}</span>
              <span>{maxTenure} {v.unit === "years" ? copy.yearsUnit : copy.monthsUnit}</span>
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between gap-3">
              <Label htmlFor="emi-rate" className="min-w-0 flex-1">{copy.rate}</Label>
              <div className="flex shrink-0 items-center gap-1">
              <Input id="emi-rate" type="number" min={0} max={RATE_MAX} step={RATE_STEP} inputMode="decimal" className="h-11 min-h-11 w-28 text-right text-base" value={v.rate} onChange={num("rate")} />
                <span aria-hidden="true" className="grid min-h-11 min-w-8 place-items-center text-muted-foreground">%</span>
              </div>
            </div>
            <Slider className="emi-slider mt-3 h-11" aria-label={copy.rateSlider} min={0} max={RATE_MAX} step={RATE_STEP} value={[sliderRate]} onValueChange={(x) => setV((s) => ({ ...s, rate: String(x[0] ?? 0) }))} />
            <div className="mt-1 flex justify-between text-sm text-muted-foreground">
              <span>0%</span>
              <span>{RATE_MAX}%</span>
            </div>
          </div>
          <Button variant="outline" size="lg" className="min-h-11" onClick={() => setV((s) => ({ ...s, amount: "0", rate: "0", tenure: "0" }))}>
            <RotateCcw aria-hidden /> {copy.reset}
          </Button>
        </div>
        <div className="rounded-xl bg-secondary p-4 sm:p-6" aria-live="polite">
          {result ? (
            <>
              <p className="text-sm font-semibold tracking-widest text-muted-foreground uppercase">{copy.monthlyEmi}</p>
              <p className="mt-1 font-display text-4xl font-semibold text-primary md:text-5xl" data-testid="emi-value">
                {formatINR(result.emi)}
              </p>
              <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row">
                <Donut principal={result.principal} interest={result.totalInterest} principalLabel={copy.principal} interestLabel={copy.interest} empty={zeroState} />
                <dl className="w-full space-y-3 text-[0.95rem]">
                  <div className="flex items-center justify-between gap-3">
                    <dt className="flex min-w-0 items-center gap-2"><span className="size-3 shrink-0 rounded-sm bg-primary" aria-hidden />{copy.principal}</dt>
                    <dd className="shrink-0 font-semibold">{formatINR(result.principal)}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="flex min-w-0 items-center gap-2"><span className="size-3 shrink-0 rounded-sm bg-gold" aria-hidden />{copy.totalInterest}</dt>
                    <dd className="shrink-0 font-semibold" data-testid="emi-interest">{formatINR(result.totalInterest)}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="min-w-0">{copy.interestShare}</dt>
                    <dd className="shrink-0 font-semibold">{result.totalPayable > 0 ? `${((result.totalInterest / result.totalPayable) * 100).toFixed(1)}%` : "0%"}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3 border-t border-border pt-3">
                    <dt className="min-w-0">{copy.totalPayment}</dt>
                    <dd className="shrink-0 font-semibold text-primary">{formatINR(result.totalPayable)}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3 text-muted-foreground">
                    <dt className="min-w-0">{copy.instalments}</dt>
                    <dd className="shrink-0">{formatIndianNumber(result.months)} {copy.monthsUnit}</dd>
                  </div>
                </dl>
              </div>
            </>
          ) : (
            <div role="alert">
              <p className="font-semibold text-destructive">{copy.invalidValues}</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-[0.95rem]">
                {problems.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>
          )}
          {!compact && <p className="mt-6 text-sm text-muted-foreground">{copy.assumptions}</p>}
        </div>
      </div>
    </div>
  );
}

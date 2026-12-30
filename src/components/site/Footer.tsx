import { Link } from "@tanstack/react-router";
import { ArrowRight, ChevronDown, Mail, MapPin, Phone } from "lucide-react";
import { LOANS } from "@/lib/loans";
import { LENDER_DISCLAIMER, TAGLINE } from "@/lib/site";
import { Logo } from "./Logo";
import { useSiteSettings } from "./settings";

const FINANCIAL_TOOLS = [
  ["/emi-calculator", "EMI Calculator"],
  ["/loan-eligibility", "Loan Eligibility Estimator"],
  ["/credit-score", "Credit Score Assistance"],
  ["/loan-affordability-calculator", "Loan Affordability Calculator"],
  ["/balance-transfer-analyzer", "Balance Transfer Analyzer"],
  ["/prepayment-calculator", "Prepayment Calculator"],
] as const;

export function Footer() {
  const s = useSiteSettings();
  const a = "text-primary-foreground/80 hover:text-gold transition-colors";
  return (
    <footer className="bg-navy-deep text-primary-foreground">
      <div className="container-page hidden gap-10 py-14 md:grid md:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo onDark />
          <p className="mt-4 font-display text-lg text-gold">{TAGLINE}</p>
          <p className="mt-3 text-sm text-primary-foreground/75">
            A Direct Selling Agent helping customers in India explore loan options and navigate the application process.
          </p>
        </div>
        <nav aria-label="Loan services">
          <h2 className="font-sans text-sm font-semibold tracking-widest text-gold uppercase">Loan Services</h2>
          <ul className="mt-4 space-y-2 text-[0.95rem]">
            {LOANS.map((l) => (
              <li key={l.slug}>
                <Link to="/loan-services/$slug" params={{ slug: l.slug }} className={a}>
                  {l.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Explore">
          <h2 className="font-sans text-sm font-semibold tracking-widest text-gold uppercase">Explore</h2>
          <ul className="mt-4 space-y-2 text-[0.95rem]">
            <li><Link to="/about" className={a}>About Us</Link></li>
            <li><Link to="/emi-calculator" className={a}>EMI Calculator</Link></li>
            <li><Link to="/loan-eligibility" className={a}>Loan Eligibility Estimator</Link></li>
            <li><Link to="/credit-score" className={a}>Credit Score Assistance</Link></li>
            <li><Link to="/loan-affordability-calculator" className={a}>Loan Affordability Calculator</Link></li>
            <li><Link to="/balance-transfer-analyzer" className={a}>Balance Transfer Analyzer</Link></li>
            <li><Link to="/prepayment-calculator" className={a}>Prepayment Calculator</Link></li>
            <li><Link to="/financial-tools" className={a}>All Financial Tools <ArrowRight className="inline size-4" aria-hidden /></Link></li>
            <li><Link to="/financial-knowledge" className={a}>Financial Knowledge</Link></li>
            <li><Link to="/government-schemes" className={a}>Government Schemes</Link></li>
            <li><Link to="/faq" className={a}>FAQs</Link></li>
            <li><Link to="/auth" className={a}>Customer Login</Link></li>
          </ul>
        </nav>
        <div>
          <h2 className="font-sans text-sm font-semibold tracking-widest text-gold uppercase">Contact</h2>
          <ul className="mt-4 space-y-3 text-[0.95rem] text-primary-foreground/80">
            {s.phone && <li className="flex gap-3">
              <Phone className="mt-1 size-4 shrink-0 text-gold" aria-hidden />
              <a href={`tel:${s.phone.replace(/\s/g, "")}`} className={a}>{s.phone}</a>
            </li>}
            {s.email && <li className="flex gap-3">
              <Mail className="mt-1 size-4 shrink-0 text-gold" aria-hidden />
              <a href={`mailto:${s.email}`} className={a}>{s.email}</a>
            </li>}
            {s.address && <li className="flex gap-3">
              <MapPin className="mt-1 size-4 shrink-0 text-gold" aria-hidden />
              <span>{s.address}</span>
            </li>}
          </ul>
          <Link to="/contact" className="mt-5 inline-block font-semibold text-gold underline-offset-4 hover:underline">
            Submit an enquiry →
          </Link>
        </div>
      </div>
      <div className="container-page space-y-5 py-8 md:hidden">
        <div>
          <Logo onDark />
          <p className="mt-3 font-display text-lg text-gold">{TAGLINE}</p>
        </div>
        <details className="group border-y border-primary-foreground/15">
          <summary className="flex min-h-12 list-none cursor-pointer items-center justify-between font-semibold text-gold [&::-webkit-details-marker]:hidden">Loan Services <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden /></summary>
          <ul className="grid grid-cols-2 gap-x-4 pb-4 text-sm">
            {LOANS.map((l) => <li key={l.slug}><Link to="/loan-services/$slug" params={{ slug: l.slug }} className={`flex min-h-11 items-center ${a}`}>{l.name}</Link></li>)}
            <li className="col-span-2"><Link to="/loan-services" className={`flex min-h-11 items-center font-semibold ${a}`}>All Loan Services</Link></li>
          </ul>
        </details>
        <details className="group border-b border-primary-foreground/15">
          <summary className="flex min-h-12 list-none cursor-pointer items-center justify-between font-semibold text-gold [&::-webkit-details-marker]:hidden">Financial Tools <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden /></summary>
          <ul className="grid grid-cols-2 gap-x-4 pb-4 text-sm">
            {FINANCIAL_TOOLS.map(([to, label]) => <li key={to}><Link to={to} className={`flex min-h-11 items-center ${a}`}>{label}</Link></li>)}
            <li className="col-span-2"><Link to="/financial-tools" className={`flex min-h-11 items-center font-semibold ${a}`}>All Financial Tools</Link></li>
          </ul>
        </details>
        <details className="group border-b border-primary-foreground/15">
          <summary className="flex min-h-12 list-none cursor-pointer items-center justify-between font-semibold text-gold [&::-webkit-details-marker]:hidden">Explore <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden /></summary>
          <ul className="grid grid-cols-2 gap-x-4 pb-4 text-sm">
            <li><Link to="/about" className={`flex min-h-11 items-center ${a}`}>About Us</Link></li>
            <li><Link to="/financial-knowledge" className={`flex min-h-11 items-center ${a}`}>Financial Knowledge</Link></li>
            <li><Link to="/government-schemes" className={`flex min-h-11 items-center ${a}`}>Government Schemes</Link></li>
            <li><Link to="/faq" className={`flex min-h-11 items-center ${a}`}>FAQs</Link></li>
            <li className="col-span-2"><Link to="/auth" className={`flex min-h-11 items-center ${a}`}>Customer Login</Link></li>
          </ul>
        </details>
        <details className="group border-b border-primary-foreground/15">
          <summary className="flex min-h-12 list-none cursor-pointer items-center justify-between font-semibold text-gold [&::-webkit-details-marker]:hidden">Contact <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden /></summary>
          <ul className="space-y-2 pb-4 text-sm text-primary-foreground/80">
            {s.phone && <li><a href={`tel:${s.phone.replace(/\s/g, "")}`} className={`flex min-h-11 items-center ${a}`}>{s.phone}</a></li>}
            {s.email && <li><a href={`mailto:${s.email}`} className={`flex min-h-11 items-center ${a}`}>{s.email}</a></li>}
            {s.address && <li className="py-2">{s.address}</li>}
            <li><Link to="/contact" className="flex min-h-11 items-center font-semibold text-gold">Submit an enquiry</Link></li>
          </ul>
        </details>
        <p className="text-sm text-primary-foreground/75">A Direct Selling Agent helping customers in India explore loan options and navigate the application process.</p>
      </div>
      <div className="border-t border-primary-foreground/15">
        <div className="container-page space-y-4 py-6 text-sm text-primary-foreground/70">
          <p>{LENDER_DISCLAIMER}</p>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p>© {new Date().getFullYear()} Arthaverse Financial Services. All rights reserved.</p>
            <ul className="flex flex-wrap gap-x-5 gap-y-1">
              <li><Link to="/privacy-policy" className={a}>Privacy Policy</Link></li>
              <li><Link to="/terms-and-conditions" className={a}>Terms and Conditions</Link></li>
              <li><Link to="/disclaimer" className={a}>Disclaimer</Link></li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}

import { Link } from "@tanstack/react-router";
import { ArrowRight, Mail, MapPin, Phone } from "lucide-react";
import { LOANS } from "@/lib/loans";
import { LENDER_DISCLAIMER, TAGLINE } from "@/lib/site";
import { Logo } from "./Logo";
import { useSiteSettings } from "./settings";

export function Footer() {
  const s = useSiteSettings();
  const a = "text-primary-foreground/80 hover:text-gold transition-colors";
  return (
    <footer className="bg-navy-deep text-primary-foreground">
      <div className="container-page grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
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

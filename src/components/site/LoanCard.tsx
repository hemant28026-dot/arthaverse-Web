import { Link } from "@tanstack/react-router";
import { ArrowRight, Briefcase, Building2, Car, GraduationCap, Home, Repeat, User, Wallet, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { LoanInfo } from "@/lib/loans";

export const LOAN_ICONS: Record<string, LucideIcon> = {
  "home-loan": Home,
  "personal-loan": User,
  "business-loan": Briefcase,
  "loan-against-property": Building2,
  "education-loan": GraduationCap,
  "car-loan": Car,
  "working-capital": Wallet,
  "balance-transfer": Repeat,
};

export function LoanCard({ loan, compactOnMobile = false }: { loan: LoanInfo; compactOnMobile?: boolean }) {
  const Icon = LOAN_ICONS[loan.slug] ?? Home;
  return (
    <article className="group relative flex min-w-0 flex-col rounded-2xl border border-border bg-card p-4 transition-all duration-300 hover:-translate-y-1 hover:border-gold hover:shadow-elegant sm:p-6">
      <Link to="/loan-services/$slug" params={{ slug: loan.slug }} className="absolute inset-0 z-10 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2">
        <span className="sr-only">Learn more about {loan.name}</span>
      </Link>
      <span className="relative flex size-10 items-center justify-center rounded-xl bg-primary text-gold transition-colors group-hover:bg-gold group-hover:text-primary sm:size-12">
        <Icon className="size-6" aria-hidden />
      </span>
      <h3 className={`relative text-base font-semibold text-primary sm:text-xl ${compactOnMobile ? "mt-2 sm:mt-5" : "mt-4 sm:mt-5"}`}>{loan.name}</h3>
      <p className={`relative mt-2 text-sm text-muted-foreground sm:text-[0.95rem] ${compactOnMobile ? "hidden md:block" : ""}`}>{loan.short}</p>
      <p className={`relative mt-3 text-xs font-medium text-foreground sm:text-sm ${compactOnMobile ? "hidden md:block" : ""}`}>
        <span className="text-muted-foreground">Best suited for: </span>
        {loan.useCase}
      </p>
      <div className={`relative z-20 flex flex-col gap-2 sm:flex-row sm:flex-wrap ${compactOnMobile ? "mt-3 pt-0 md:mt-auto md:pt-6" : "mt-auto pt-5 sm:pt-6"}`}>
        <Button asChild variant="outline" size="lg" className="w-full px-3 sm:w-auto sm:px-4">
          <Link to="/loan-services/$slug" params={{ slug: loan.slug }} aria-label={`Learn more about ${loan.name}`}>
            Learn More <ArrowRight aria-hidden />
          </Link>
        </Button>
        <Button asChild variant="gold" size="lg" className="w-full px-3 sm:w-auto sm:px-4">
          <Link to="/loan-services/$slug" params={{ slug: loan.slug }} hash="enquire" aria-label={`Enquire about ${loan.name}`}>
            Enquire Now
          </Link>
        </Button>
      </div>
    </article>
  );
}

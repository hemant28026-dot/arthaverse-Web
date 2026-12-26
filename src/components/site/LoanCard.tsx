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

export function LoanCard({ loan }: { loan: LoanInfo }) {
  const Icon = LOAN_ICONS[loan.slug] ?? Home;
  return (
    <article className="group flex flex-col rounded-2xl border border-border bg-card p-6 transition-all duration-300 hover:-translate-y-1 hover:border-gold hover:shadow-elegant">
      <span className="flex size-12 items-center justify-center rounded-xl bg-primary text-gold transition-colors group-hover:bg-gold group-hover:text-primary">
        <Icon className="size-6" aria-hidden />
      </span>
      <h3 className="mt-5 text-xl font-semibold text-primary">{loan.name}</h3>
      <p className="mt-2 text-[0.95rem] text-muted-foreground">{loan.short}</p>
      <p className="mt-3 text-sm font-medium text-foreground">
        <span className="text-muted-foreground">Best suited for: </span>
        {loan.useCase}
      </p>
      <div className="mt-auto flex flex-wrap gap-2 pt-6">
        <Button asChild variant="outline" size="lg" className="px-4">
          <Link to="/loan-services/$slug" params={{ slug: loan.slug }} aria-label={`Learn more about ${loan.name}`}>
            Learn More <ArrowRight aria-hidden />
          </Link>
        </Button>
        <Button asChild variant="gold" size="lg" className="px-4">
          <Link to="/loan-services/$slug" params={{ slug: loan.slug }} hash="enquire" aria-label={`Enquire about ${loan.name}`}>
            Enquire Now
          </Link>
        </Button>
      </div>
    </article>
  );
}

import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronDown, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "@/hooks/use-auth";
import { LOANS } from "@/lib/loans";
import { Logo } from "./Logo";

const TOOLS = [
  { to: "/emi-calculator", label: "EMI Calculator" },
  { to: "/loan-eligibility", label: "Loan Eligibility Estimator" },
  { to: "/credit-score", label: "Credit Score Assistance" },
  { to: "/loan-affordability-calculator", label: "Loan Affordability Calculator" },
  { to: "/balance-transfer-analyzer", label: "Balance Transfer Analyzer" },
  { to: "/prepayment-calculator", label: "Prepayment Calculator" },
  { to: "/financial-tools", label: "All Financial Tools" },
] as const;

const LINKS = [
  { to: "/about", label: "About Us" },
  { to: "/financial-knowledge", label: "Financial Knowledge" },
  { to: "/government-schemes", label: "Government Schemes" },
  { to: "/contact", label: "Contact Us" },
] as const;

const linkClass =
  "rounded-md px-2.5 py-2 text-[0.95rem] font-medium text-foreground/85 transition-colors hover:text-primary hover:bg-accent data-[status=active]:text-primary";

function AccountButton({ onNavigate }: { onNavigate?: () => void }) {
  const { user, isStaff, signOut } = useAuth();
  if (!user) {
    return (
      <Button asChild variant="outline" size="lg" className="px-4">
        <Link to="/auth" onClick={onNavigate}>
          Customer Login
        </Link>
      </Button>
    );
  }
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="lg" className="px-4">
          My Account <ChevronDown aria-hidden />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-48">
        <DropdownMenuItem asChild>
          <Link to="/dashboard" onClick={onNavigate}>
            My Dashboard
          </Link>
        </DropdownMenuItem>
        {isStaff && (
          <DropdownMenuItem asChild>
            <Link to="/admin" onClick={onNavigate}>
              Admin Workspace
            </Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => void signOut()}>Sign out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function Header() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-sm">
      <div className="container-page flex h-[4.5rem] items-center justify-between gap-4">
        <Logo />
        <nav aria-label="Main" className="hidden items-center xl:flex">
          <Link to="/" className={linkClass} activeOptions={{ exact: true }}>
            Home
          </Link>
          <Link to="/about" className={linkClass}>
            About Us
          </Link>
          <DropdownMenu>
            <DropdownMenuTrigger className={linkClass + " inline-flex items-center gap-1"}>
              Loan Services <ChevronDown className="size-4" aria-hidden />
            </DropdownMenuTrigger>
            <DropdownMenuContent className="min-w-60">
              {LOANS.map((l) => (
                <DropdownMenuItem key={l.slug} asChild>
                  <Link to="/loan-services/$slug" params={{ slug: l.slug }}>
                    {l.name}
                  </Link>
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link to="/loan-services">All Loan Services</Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <DropdownMenu>
            <DropdownMenuTrigger className={linkClass + " inline-flex items-center gap-1"}>
              Financial Tools <ChevronDown className="size-4" aria-hidden />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="max-h-[80vh] min-w-72 overflow-y-auto rounded-xl border-[#d8c58f] bg-[#fbf7ed] p-2 shadow-xl shadow-primary/15">
              {TOOLS.map((t) => (
                <DropdownMenuItem key={t.to} asChild className="cursor-pointer rounded-lg px-3 py-2.5 text-primary transition-colors focus:bg-primary focus:text-primary-foreground">
                  <Link to={t.to}>{t.label}</Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          {LINKS.slice(1).map((l) => (
            <Link key={l.to} to={l.to} className={linkClass}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <div className="hidden sm:block">
            <AccountButton />
          </div>
          <Button asChild variant="gold" size="lg" className="hidden px-5 md:inline-flex">
            <Link to="/contact">Enquire Now</Link>
          </Button>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon-lg" className="xl:hidden" aria-label={open ? "Close menu" : "Open menu"}>
                <Menu aria-hidden />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[88vw] max-w-sm overflow-y-auto p-6">
              <SheetTitle className="font-display text-xl text-primary">Menu</SheetTitle>
              <nav aria-label="Mobile" className="mt-4 flex flex-col text-base">
                <Link to="/" onClick={close} className="flex min-h-12 items-center border-b border-border py-3 font-medium">
                  Home
                </Link>
                <Link to="/about" onClick={close} className="flex min-h-12 items-center border-b border-border py-3 font-medium">
                  About Us
                </Link>
                <details className="group border-b border-border">
                  <summary className="flex min-h-12 list-none cursor-pointer items-center justify-between font-semibold text-primary [&::-webkit-details-marker]:hidden">Loan Services <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden /></summary>
                  <div className="pb-2 pl-3">
                    {LOANS.map((l) => (
                      <Link key={l.slug} to="/loan-services/$slug" params={{ slug: l.slug }} onClick={close} className="flex min-h-12 items-center py-2">
                        {l.name}
                      </Link>
                    ))}
                    <Link to="/loan-services" onClick={close} className="flex min-h-12 items-center font-semibold text-primary">All Loan Services</Link>
                  </div>
                </details>
                <details className="group border-b border-border">
                  <summary className="flex min-h-12 list-none cursor-pointer items-center justify-between font-semibold text-primary [&::-webkit-details-marker]:hidden">Financial Tools <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden /></summary>
                  <div className="pb-2 pl-3">
                    {TOOLS.map((t) => (
                      <Link key={t.to} to={t.to} onClick={close} className="flex min-h-12 items-center py-2">
                        {t.label}
                      </Link>
                    ))}
                  </div>
                </details>
                {LINKS.slice(1).map((l) => (
                  <Link key={l.to} to={l.to} onClick={close} className="flex min-h-12 items-center border-b border-border py-3 font-medium">
                    {l.label}
                  </Link>
                ))}
              </nav>
              <div className="mt-6 flex flex-col gap-3">
                <Button asChild variant="gold" size="xl">
                  <Link to="/contact" onClick={close}>
                    Enquire Now
                  </Link>
                </Button>
                <AccountButton onNavigate={close} />
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

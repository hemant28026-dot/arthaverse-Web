import { useEffect, useState, type ReactNode } from "react";
import { MessageCircle, Phone } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { DEFAULT_WHATSAPP_MESSAGE, whatsappLink } from "@/lib/site";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { useSiteSettings } from "./settings";

export function SiteLayout({ children }: { children: ReactNode }) {
  const s = useSiteSettings();
  const wa = whatsappLink(s.whatsapp, DEFAULT_WHATSAPP_MESSAGE);
  const quickActionGrid = s.phone && wa ? "grid-cols-3" : s.phone || wa ? "grid-cols-2" : "grid-cols-1";
  const [formControlFocused, setFormControlFocused] = useState(false);

  useEffect(() => {
    let frame = 0;
    const selector = 'input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]), textarea, [role="combobox"]';
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setFormControlFocused(document.activeElement instanceof Element && document.activeElement.matches(selector)));
    };
    document.addEventListener("focusin", update);
    document.addEventListener("focusout", update);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("focusin", update);
      document.removeEventListener("focusout", update);
    };
  }, []);
  return (
    <div className="flex min-h-screen flex-col pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-0">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-primary focus:p-3 focus:text-primary-foreground">
        Skip to content
      </a>
      <Header />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer />
      {wa && (
        <a
          href={wa}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with Arthaverse on WhatsApp"
          className="fixed right-4 bottom-4 z-30 hidden size-14 items-center justify-center rounded-full bg-success text-primary-foreground shadow-lg transition-transform hover:scale-105 md:flex"
        >
          <MessageCircle className="size-7" aria-hidden />
        </a>
      )}
      <nav aria-label="Quick contact" className={`${formControlFocused ? "hidden" : "fixed"} inset-x-0 bottom-0 z-50 border-t border-gold/30 bg-primary/95 px-2 pt-2 text-primary-foreground shadow-[0_-8px_24px_rgba(12,30,49,0.18)] backdrop-blur md:hidden`} style={{ paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))" }}>
        <div className={`container-page grid ${quickActionGrid} gap-2`}>
          {s.phone && (
            <a href={`tel:${s.phone.replace(/\s/g, "")}`} className="flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-lg px-1 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-foreground/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold">
              <Phone className="size-4 text-gold" aria-hidden /> Call
            </a>
          )}
          {wa && (
            <a href={wa} target="_blank" rel="noopener noreferrer" className="flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-lg px-1 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-foreground/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold">
              <MessageCircle className="size-4 text-gold" aria-hidden /> WhatsApp
            </a>
          )}
          <Button asChild variant="gold" size="lg" className="min-h-12 w-full text-sm">
            <Link to="/contact">Enquire Now</Link>
          </Button>
        </div>
      </nav>
    </div>
  );
}

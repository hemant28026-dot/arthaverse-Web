import type { ReactNode } from "react";
import { MessageCircle } from "lucide-react";
import { DEFAULT_WHATSAPP_MESSAGE, whatsappLink } from "@/lib/site";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { useSiteSettings } from "./settings";

export function SiteLayout({ children }: { children: ReactNode }) {
  const s = useSiteSettings();
  const wa = whatsappLink(s.whatsapp, DEFAULT_WHATSAPP_MESSAGE);
  return (
    <div className="flex min-h-screen flex-col">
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
          className="fixed right-4 bottom-4 z-30 flex size-14 items-center justify-center rounded-full bg-success text-primary-foreground shadow-lg transition-transform hover:scale-105"
        >
          <MessageCircle className="size-7" aria-hidden />
        </a>
      )}
    </div>
  );
}

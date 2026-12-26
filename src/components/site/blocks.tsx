import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Info, MessageCircle, Phone } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { DEFAULT_WHATSAPP_MESSAGE, LENDER_DISCLAIMER, whatsappLink } from "@/lib/site";
import { cn } from "@/lib/utils";
import { useSiteSettings } from "./settings";

export function PageHero({ eyebrow, title, intro, children }: { eyebrow: string; title: string; intro: string; children?: ReactNode }) {
  return (
    <section className="relative overflow-hidden bg-primary text-primary-foreground">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 -bottom-40 size-[28rem] rounded-full border border-gold/30"
      />
      <div aria-hidden className="pointer-events-none absolute -right-10 -bottom-52 size-[28rem] rounded-full border border-gold/15" />
      <div className="container-page relative py-14 md:py-20">
        <p className="text-sm font-semibold tracking-[0.2em] text-gold uppercase">{eyebrow}</p>
        <h1 className="mt-3 max-w-3xl text-4xl font-semibold md:text-5xl">{title}</h1>
        <p className="mt-5 max-w-2xl text-lg text-primary-foreground/85">{intro}</p>
        {children && <div className="mt-8 flex flex-wrap gap-3">{children}</div>}
      </div>
    </section>
  );
}

export function Section({ className, children, tone = "plain" }: { className?: string; children: ReactNode; tone?: "plain" | "soft" }) {
  return (
    <section className={cn("py-14 md:py-20", tone === "soft" && "bg-secondary", className)}>
      <div className="container-page">{children}</div>
    </section>
  );
}

export function SectionHeading({ eyebrow, title, intro }: { eyebrow?: string; title: string; intro?: string }) {
  return (
    <div className="mb-10 max-w-3xl">
      {eyebrow && <p className="text-sm font-semibold tracking-[0.2em] text-warning uppercase">{eyebrow}</p>}
      <h2 className="mt-2 text-3xl font-semibold text-primary md:text-4xl">{title}</h2>
      {intro && <p className="mt-4 text-lg text-muted-foreground">{intro}</p>}
    </div>
  );
}

export function DisclaimerNote({ children }: { children?: ReactNode }) {
  return (
    <div role="note" className="flex gap-3 rounded-xl border border-gold/50 bg-accent/60 p-4 text-[0.95rem] text-foreground">
      <Info className="mt-0.5 size-5 shrink-0 text-warning" aria-hidden />
      <p>{children ?? LENDER_DISCLAIMER}</p>
    </div>
  );
}

export function FaqList({ items }: { items: { q: string; a: string }[] }) {
  return (
    <Accordion type="single" collapsible className="rounded-xl border border-border bg-card px-5">
      {items.map((f, i) => (
        <AccordionItem key={f.q} value={`faq-${i}`} className="last:border-b-0">
          <AccordionTrigger className="py-5 text-left text-lg font-semibold text-primary">{f.q}</AccordionTrigger>
          <AccordionContent className="text-base text-muted-foreground">{f.a}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

/** Call and WhatsApp appear only once verified numbers are saved in the admin settings. */
export function ContactButtons({ message = DEFAULT_WHATSAPP_MESSAGE, onDark = false }: { message?: string; onDark?: boolean }) {
  const s = useSiteSettings();
  const wa = whatsappLink(s.whatsapp, message);
  const variant = onDark ? "onDark" : "outline";
  return (
    <>
      {s.phone && (
        <Button asChild variant={variant} size="xl">
          <a href={`tel:${s.phone.replace(/\s/g, "")}`}>
            <Phone aria-hidden /> Call Now
          </a>
        </Button>
      )}
      {wa && (
        <Button asChild variant={variant} size="xl">
          <a href={wa} target="_blank" rel="noopener noreferrer">
            <MessageCircle aria-hidden /> WhatsApp Us
          </a>
        </Button>
      )}
    </>
  );
}

export function CtaBand({ title = "Ready to talk about your loan needs?", message }: { title?: string; message?: string }) {
  return (
    <section className="bg-primary text-primary-foreground">
      <div className="container-page flex flex-col items-start gap-6 py-14 md:flex-row md:items-center md:justify-between">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-semibold">{title}</h2>
          <p className="mt-3 text-primary-foreground/80">
            Send us your details and our team will review them and contact you. There is no obligation, and approval always
            rests with the lender.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button asChild variant="gold" size="xl">
            <Link to="/contact">Submit Enquiry</Link>
          </Button>
          <ContactButtons onDark {...(message ? { message } : {})} />
        </div>
      </div>
    </section>
  );
}

export function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2.5">
      {items.map((i) => (
        <li key={i} className="flex gap-3">
          <span aria-hidden className="mt-2.5 size-2 shrink-0 rounded-full bg-gold" />
          <span>{i}</span>
        </li>
      ))}
    </ul>
  );
}

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <>
      <PageHero eyebrow="Legal" title={title} intro={`Last updated: ${updated}`} />
      <Section>
        <div className="mx-auto max-w-3xl space-y-6 [&_h2]:mt-8 [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:text-primary [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-6">
          <DisclaimerNote>
            This page is a working draft. Items marked [To be confirmed] need details from Arthaverse, and the full text should
            be reviewed by a qualified professional against applicable Indian requirements before launch.
          </DisclaimerNote>
          {children}
        </div>
      </Section>
    </>
  );
}

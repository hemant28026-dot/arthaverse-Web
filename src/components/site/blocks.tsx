import { useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Info, MessageCircle, Phone } from "lucide-react";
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
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div className="rounded-[2rem] border border-[#d8c58f] bg-[#fbf7ed] p-3 shadow-xl shadow-primary/5 sm:p-5 lg:p-7">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((f, i) => {
          const isOpen = openIndex === i;
          const answerId = `faq-answer-${i}`;

          return (
            <button
              key={f.q}
              type="button"
              aria-label={`${isOpen ? "Hide answer" : "Show answer"}: ${f.q}`}
              aria-expanded={isOpen}
              aria-controls={answerId}
              onClick={() => setOpenIndex((current) => (current === i ? null : i))}
              className="group w-full rounded-2xl text-left outline-none focus-visible:ring-2 focus-visible:ring-[#bb9140] focus-visible:ring-offset-4 focus-visible:ring-offset-[#fbf7ed] md:transition-transform md:duration-300 md:ease-out md:hover:-translate-y-1 [perspective:1200px]"
            >
              <span
                className={`grid min-h-60 w-full transition-transform duration-700 ease-in-out motion-reduce:transition-none [transform-style:preserve-3d] ${
                  isOpen ? "[transform:rotateY(180deg)]" : ""
                }`}
              >
                <span
                  aria-hidden={isOpen}
                  className="col-start-1 row-start-1 flex min-h-60 flex-col justify-between overflow-hidden rounded-2xl border border-primary/10 bg-white/90 p-5 shadow-sm transition-[border-color,box-shadow] duration-300 md:group-hover:border-[#bb9140]/60 md:group-hover:shadow-md sm:p-6 [backface-visibility:hidden]"
                >
                  <span className="flex items-center justify-between gap-3">
                    <span className="text-xs font-bold tracking-[0.2em] text-[#9a742d] uppercase">Question {String(i + 1).padStart(2, "0")}</span>
                    <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full border border-[#d8c58f] text-lg text-primary transition-colors md:group-hover:bg-[#d8c58f]/25">
                      +
                    </span>
                  </span>
                  <span className="py-5 text-lg leading-snug font-semibold text-primary sm:text-xl">{f.q}</span>
                  <span className="text-xs font-medium tracking-wide text-primary/55 uppercase">Select to reveal answer</span>
                </span>

                <span
                  id={answerId}
                  aria-hidden={!isOpen}
                  className="col-start-1 row-start-1 flex min-h-60 flex-col justify-center rounded-2xl border border-[#c7a75e] bg-primary p-5 text-primary-foreground shadow-md transition-shadow duration-300 md:group-hover:shadow-lg sm:p-6 [backface-visibility:hidden] [transform:rotateY(180deg)]"
                >
                  <span className="text-sm leading-relaxed text-primary-foreground/90 sm:text-base">{f.a}</span>
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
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

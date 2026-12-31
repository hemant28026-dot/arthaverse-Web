import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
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
      <div className="container-page relative py-10 md:py-20">
        <p className="text-sm font-semibold tracking-[0.2em] text-gold uppercase">{eyebrow}</p>
        <h1 className="mt-3 max-w-3xl text-3xl leading-tight font-semibold sm:text-4xl md:text-5xl">{title}</h1>
        <p className="mt-5 max-w-2xl text-lg text-primary-foreground/85">{intro}</p>
        {children && <div className="mt-8 flex flex-wrap gap-3">{children}</div>}
      </div>
    </section>
  );
}

export function Section({ className, children, tone = "plain" }: { className?: string; children: ReactNode; tone?: "plain" | "soft" }) {
  return (
    <section className={cn("py-12 md:py-16", tone === "soft" && "bg-secondary", className)}>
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

type FaqItem = { q: string; a: string };
type FaqLanguage = "en" | "mr";
type FaqDeckTransition = { from: number; to: number; direction: -1 | 1; phase: "out" | "in"; focusAfter: boolean };

const FAQ_LABELS: Record<FaqLanguage, { previous: string; next: string; all: string; hideAll: string; swipe: string; count: (current: number, total: number) => string }> = {
  en: {
    previous: "Previous",
    next: "Next",
    all: "View all questions",
    hideAll: "Hide all questions",
    swipe: "Swipe to see more",
    count: (current, total) => `${current} of ${total}`,
  },
  mr: {
    previous: "मागील",
    next: "पुढील",
    all: "सर्व प्रश्न पहा",
    hideAll: "सर्व प्रश्न लपवा",
    swipe: "अधिक पाहण्यासाठी स्वाइप करा",
    count: (current, total) => `${total} पैकी ${current}`,
  },
};

function MobileFaqDeck({ items, allItems, language }: { items: FaqItem[]; allItems: FaqItem[]; language: FaqLanguage }) {
  const labels = FAQ_LABELS[language];
  const deckRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const dragRef = useRef<{ pointerId: number; startX: number; startY: number; lastX: number; lastTime: number; horizontal: boolean } | null>(null);
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);
  const [transition, setTransition] = useState<FaqDeckTransition | null>(null);
  const transitionRef = useRef<FaqDeckTransition | null>(null);
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [nudge, setNudge] = useState(false);
  const [allOpen, setAllOpen] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const node = deckRef.current;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setReducedMotion(media.matches);
    syncMotion();
    media.addEventListener("change", syncMotion);
    if (!node || media.matches) return () => media.removeEventListener("change", syncMotion);
    if (typeof IntersectionObserver === "undefined") return () => media.removeEventListener("change", syncMotion);
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        setNudge(true);
        window.setTimeout(() => setNudge(false), 950);
        observer.disconnect();
      }
    }, { threshold: 0.45 });
    observer.observe(node);
    return () => {
      observer.disconnect();
      media.removeEventListener("change", syncMotion);
    };
  }, []);

  const navigate = (direction: -1 | 1, focusAfter = false) => {
    if (items.length < 2 || transitionRef.current) return;
    setNudge(false);
    const from = activeRef.current;
    const to = (from + direction + items.length) % items.length;
    if (reducedMotion) {
      activeRef.current = to;
      setActive(to);
      if (focusAfter) window.requestAnimationFrame(() => cardRefs.current[to]?.focus({ preventScroll: true }));
      return;
    }
    const next: FaqDeckTransition = { from, to, direction, phase: "out", focusAfter };
    transitionRef.current = next;
    setTransition(next);
  };

  const advanceTransition = useCallback((expected: FaqDeckTransition) => {
    if (transitionRef.current !== expected) return;
    if (expected.phase === "out" && !reducedMotion) {
      const entering: FaqDeckTransition = { ...expected, phase: "in" };
      transitionRef.current = entering;
      setTransition(entering);
      return;
    }
    activeRef.current = expected.to;
    setActive(expected.to);
    transitionRef.current = null;
    setTransition(null);
    if (expected.focusAfter) window.requestAnimationFrame(() => cardRefs.current[expected.to]?.focus({ preventScroll: true }));
  }, [reducedMotion]);

  useEffect(() => {
    if (!transition) return;
    if (reducedMotion) {
      advanceTransition(transition);
      return;
    }
    const timer = window.setTimeout(() => advanceTransition(transition), 360);
    return () => window.clearTimeout(timer);
  }, [transition, reducedMotion, advanceTransition]);

  const endSwipe = (direction: -1 | 1) => {
    dragRef.current = null;
    setDragging(false);
    setDragX(0);
    navigate(direction);
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (transitionRef.current || (event.pointerType === "mouse" && event.button !== 0)) return;
    setNudge(false);
    dragRef.current = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, lastX: event.clientX, lastTime: event.timeStamp, horizontal: false };
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 1.1) drag.horizontal = true;
    if (!drag.horizontal) return;
    drag.lastX = event.clientX;
    drag.lastTime = event.timeStamp;
    setDragging(true);
    setDragX(dx);
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const dx = event.clientX - drag.startX;
    const elapsed = Math.max(1, event.timeStamp - drag.lastTime);
    const speed = (event.clientX - drag.lastX) / elapsed;
    const quickFlick = Math.abs(speed) > 0.45 && Math.abs(dx) > 12;
    if (drag.horizontal && (Math.abs(dx) > 60 || quickFlick)) endSwipe(dx < 0 ? 1 : -1);
    else {
      dragRef.current = null;
      setDragging(false);
      setDragX(0);
    }
  };

  const handlePointerCancel = () => {
    dragRef.current = null;
    setDragging(false);
    setDragX(0);
  };

  const visibleItems = allItems.length ? allItems : items;
  const displayIndex = transition?.phase === "in" ? transition.to : active;
  const current = items[displayIndex];

  return (
    <div className="md:hidden">
      <style>{`@keyframes arthaverse-faq-nudge { 0%,100% { transform: translateX(0) rotate(0); } 28% { transform: translateX(-13px) rotate(-1.2deg); } 62% { transform: translateX(10px) rotate(.9deg); } } @media (prefers-reduced-motion: reduce) { .arthaverse-faq-nudge { animation: none !important; } }`}</style>
      <div
        ref={deckRef}
        className="grid overflow-x-clip touch-pan-y select-none [overscroll-behavior-x:contain]"
        aria-label={language === "mr" ? "वारंवार विचारले जाणारे प्रश्न" : "Frequently asked questions"}
      >
        {items.map((item, index) => {
          const depth = (index - active + items.length) % items.length;
          const isTop = index === displayIndex;
          const isOutgoing = transition?.from === index;
          const isIncoming = transition?.to === index;
          const onDeck = transition ? isIncoming || isOutgoing : depth < 3;
          const baseTransform = depth === 1 ? "translate3d(0, 10px, 0) scale(.965)" : depth === 2 ? "translate3d(0, 20px, 0) scale(.93)" : "translate3d(0, 0, 0) scale(1)";
          const outgoingX = transition?.direction === 1 ? -115 : 115;
          const incomingX = -outgoingX;
          let transform = isTop ? `translate3d(${dragX}px, 0, 0) rotate(${dragX * 0.035}deg)` : baseTransform;
          let opacity = onDeck ? 1 : 0;
          let zIndex = isTop ? 30 : 3 - depth;
          let cardTransition = "transform 300ms cubic-bezier(.2,.75,.25,1), opacity 300ms ease";
          if (transition && isOutgoing) {
            transform = `translate3d(${outgoingX}vw, 0, 0) rotate(${outgoingX * 0.07}deg)`;
            opacity = 0;
            zIndex = 40;
            if (transition.phase === "in") cardTransition = "none";
          } else if (transition && isIncoming) {
            transform = transition.phase === "out" ? `translate3d(${incomingX}vw, 0, 0)` : "translate3d(0, 0, 0) rotate(0deg)";
            opacity = transition.phase === "in" ? 1 : 0;
            zIndex = 41;
            if (transition.phase === "out") cardTransition = "none";
          }
          return (
            <article
              ref={(node) => { cardRefs.current[index] = node; }}
              key={`${item.q}-${index}`}
              role="group"
              aria-roledescription="slide"
              aria-label={isTop ? `${displayIndex + 1} ${language === "mr" ? "पैकी" : "of"} ${items.length}: ${item.q}` : undefined}
              aria-hidden={!isTop}
              tabIndex={isTop ? 0 : -1}
              onKeyDown={(event) => {
                if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
                  event.preventDefault();
                  const direction = event.key === "ArrowLeft" ? 1 : -1;
                  navigate(direction, true);
                }
              }}
              onPointerDown={isTop ? handlePointerDown : undefined}
              onPointerMove={isTop ? handlePointerMove : undefined}
              onPointerUp={isTop ? handlePointerUp : undefined}
              onPointerCancel={isTop ? handlePointerCancel : undefined}
              onTransitionEnd={(event) => {
                if (event.target !== event.currentTarget || event.propertyName !== "transform" || !transition) return;
                const completedIndex = transition.phase === "out" ? transition.from : transition.to;
                if (index === completedIndex) advanceTransition(transition);
              }}
              className={`col-start-1 row-start-1 min-h-60 rounded-2xl border border-[#d8c58f] bg-[#fbf7ed] p-5 text-left shadow-xl shadow-primary/15 touch-pan-y focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#bb9140] ${onDeck ? "" : "pointer-events-none opacity-0"} ${isTop && nudge ? "arthaverse-faq-nudge" : ""}`}
              style={{
                zIndex,
                transform,
                opacity,
                transition: dragging || reducedMotion ? "none" : cardTransition,
                animation: isTop && nudge && !transition && !dragging ? "arthaverse-faq-nudge 900ms ease-in-out 1" : undefined,
              }}
            >
              <h3 className={`${isTop ? "" : "invisible"} font-serif text-[20px] leading-snug font-semibold text-primary`}>{item.q}</h3>
              <p className={`${isTop ? "" : "invisible"} mt-4 text-[15px] leading-relaxed text-foreground`}>{item.a}</p>
            </article>
          );
        })}
      </div>
      {current && <p className="mt-7 text-center text-xs font-semibold tracking-wide text-muted-foreground">{labels.swipe}</p>}
      <div className="mt-2 flex items-center justify-between gap-2">
        <button type="button" disabled={Boolean(transition)} className="inline-flex min-h-11 min-w-20 items-center justify-center rounded-lg px-3 text-sm font-semibold text-primary hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold disabled:opacity-50" onClick={() => navigate(-1)}>{labels.previous}</button>
        <span aria-live="polite" aria-atomic="true" className="text-sm font-semibold text-primary">{items.length ? labels.count(displayIndex + 1, items.length) : "0 of 0"}</span>
        <button type="button" disabled={Boolean(transition)} className="inline-flex min-h-11 min-w-20 items-center justify-center rounded-lg px-3 text-sm font-semibold text-primary hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold disabled:opacity-50" onClick={() => navigate(1)}>{labels.next}</button>
      </div>
      <button type="button" aria-expanded={allOpen} className="mt-1 inline-flex min-h-11 w-full items-center justify-center rounded-lg px-3 text-sm font-semibold text-primary underline underline-offset-4 hover:text-[#9a742d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold" onClick={() => setAllOpen((value) => !value)}>{allOpen ? labels.hideAll : labels.all}</button>
      {allOpen && (
        <div className="mt-3 space-y-3 rounded-xl border border-[#d8c58f] bg-white/75 p-4">
          {visibleItems.map((item, index) => (
            <article key={`${item.q}-all-${index}`} className="border-b border-primary/10 pb-3 last:border-0 last:pb-0">
              <h3 className="font-serif text-base font-semibold text-primary">{item.q}</h3>
              <p className="mt-1 text-[15px] leading-relaxed text-foreground">{item.a}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export function FaqList({ items, allItems, language = "en" }: { items: FaqItem[]; allItems?: FaqItem[]; language?: FaqLanguage }) {
  const id = useId();
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div className="rounded-2xl border border-[#d8c58f] bg-[#fbf7ed] p-3 shadow-xl shadow-primary/5 sm:p-5 lg:p-7">
      <MobileFaqDeck items={items} allItems={allItems ?? items} language={language} />
      <div className="hidden auto-rows-fr grid-cols-1 gap-4 md:grid md:grid-cols-2 lg:grid-cols-3">
        {items.map((f, i) => {
          const isOpen = openIndex === i;
          const answerId = `${id}-faq-answer-${i}`;

          return (
            <button
              key={f.q}
              type="button"
              aria-label={`${isOpen ? "Hide answer" : "Show answer"}: ${f.q}`}
              aria-expanded={isOpen}
              aria-controls={answerId}
              onClick={() => setOpenIndex((current) => (current === i ? null : i))}
              className="group relative block min-h-60 w-full touch-manipulation rounded-2xl text-left [perspective:1100px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#bb9140] focus-visible:ring-offset-4 focus-visible:ring-offset-[#fbf7ed]"
            >
              <span className={`relative grid h-full min-h-60 w-full [transform-style:preserve-3d] transition-transform duration-[700ms] ease-in-out motion-reduce:transition-none md:block ${isOpen ? "[transform:rotateY(180deg)]" : ""}`}>
                <span
                  aria-hidden={isOpen}
                  className="col-start-1 row-start-1 flex min-h-60 flex-col items-center justify-center rounded-2xl border border-primary/10 bg-white/95 p-6 text-center shadow-sm transition-[border-color,box-shadow] duration-300 group-hover:border-[#bb9140]/60 group-hover:shadow-md md:absolute md:inset-0 md:flex md:items-start md:justify-between md:overflow-hidden md:text-left [backface-visibility:hidden]"
                >
                  <span className="text-lg leading-snug font-semibold text-primary sm:text-xl">{f.q}</span>
                  <span className="mt-4 hidden text-xs font-semibold tracking-[0.12em] text-[#9a742d] uppercase md:inline-flex">Tap to see answer</span>
                </span>
                <span
                  id={answerId}
                  aria-hidden={!isOpen}
                  className="col-start-1 row-start-1 flex min-h-60 items-center justify-center rounded-2xl border border-[#c7a75e] bg-primary p-6 text-center text-primary-foreground shadow-md md:absolute md:inset-0 md:overflow-y-auto md:text-left [backface-visibility:hidden] [transform:rotateY(180deg)]"
                >
                  <span className="text-[0.95rem] leading-relaxed text-primary-foreground sm:text-base">{f.a}</span>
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
      <div className="container-page flex flex-col items-start gap-6 py-10 md:flex-row md:items-center md:justify-between md:py-14">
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

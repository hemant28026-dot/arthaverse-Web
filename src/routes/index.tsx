import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, BadgeCheck, Calculator, ClipboardList, FileCheck2, FileText, Gauge, Handshake, LayoutGrid, MessagesSquare, Search, Send, Smartphone, Wallet, Waypoints } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { ContactButtons, CtaBand, DisclaimerNote, FaqList, Section, SectionHeading } from "@/components/site/blocks";
import { EmiCalculator } from "@/components/site/EmiCalculator";
import { LoanCard } from "@/components/site/LoanCard";
import { SiteLayout } from "@/components/site/SiteLayout";
import { FAQS } from "@/lib/faqs";
import { LOANS } from "@/lib/loans";
import { calculateEmi, estimateEligibility, formatINR } from "@/lib/finance";
import { listPosts } from "@/lib/public.functions";
import { TAGLINE, formatDate, seo } from "@/lib/site";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: seo(
      "Loan Assistance and Financial Guidance in India",
      "Explore home, personal, business and other loan options, calculate your EMI and get step-by-step assistance from Arthaverse Financial Services, a Direct Selling Agent.",
    ),
  }),
  loader: () => listPosts({ data: { limit: 3, page: 1 } }),
  component: Index,
});

const WHY = [
  { icon: Handshake, title: "Customer-focused assistance", text: "We listen to your need first and guide you towards relevant loan categories." },
  { icon: FileText, title: "Clear loan information", text: "Plain-language explanations of eligibility factors, documents and costs to consider." },
  { icon: ClipboardList, title: "Support during application", text: "Help with paperwork and coordination while your application is with the lender." },
  { icon: LayoutGrid, title: "Multiple loan categories", text: "Eight loan categories in one place, from home loans to balance transfers." },
  { icon: MessagesSquare, title: "Transparent communication", text: "We tell you clearly what we do, what the lender decides, and what we cannot promise." },
  { icon: Smartphone, title: "Convenient enquiry process", text: "A short form you can complete from your phone in a couple of minutes." },
  { icon: Gauge, title: "Application progress updates", text: "Sign in to your dashboard to follow each stage of your application." },
  { icon: BadgeCheck, title: "Easy access to information", text: "Calculators, credit score guidance and a growing knowledge centre." },
];

const STEPS = [
  { title: "Explore suitable loan categories.", text: "Compare the available loan categories and choose one that fits your purpose.", icon: Search },
  { title: "Submit an enquiry.", text: "Share your contact details and a few basic details about the assistance you need.", icon: Send },
  { title: "Arthaverse reviews the basic requirements.", text: "The team reviews the information shared so it can understand the request and outline possible next steps.", icon: ClipboardList },
  { title: "A representative contacts you.", text: "A representative contacts you to discuss the enquiry and explain the assistance process.", icon: MessagesSquare },
  { title: "Relevant documents are requested, when necessary.", text: "When documents are needed, the team tells you what may be relevant to the application.", icon: FileText },
  { title: "The application is supported and submitted to an appropriate lender, where applicable.", text: "Arthaverse can help coordinate the application; the lender determines its own review requirements.", icon: FileCheck2 },
  { title: "The lender evaluates the application.", text: "The lender independently assesses the application under its own policies and criteria.", icon: Gauge },
  { title: "You receive progress updates.", text: "You can receive updates as the application moves through the assistance process.", icon: Waypoints },
  { title: "The lender communicates the final decision and disbursement process.", text: "The lender communicates its decision and, if approved, the terms and process for disbursement.", icon: Wallet },
];

const MOBILE_STEPS_MR = [
  { title: "योग्य कर्ज प्रकारांचा शोध घ्या.", text: "उपलब्ध कर्ज प्रकारांची तुलना करा आणि तुमच्या उद्देशाला योग्य पर्याय निवडा." },
  { title: "चौकशी पाठवा.", text: "तुमचे संपर्क तपशील आणि आवश्यक सहाय्याबद्दल काही प्राथमिक माहिती द्या." },
  { title: "Arthaverse प्राथमिक गरजांचा आढावा घेते.", text: "विनंती समजून घेण्यासाठी आणि पुढील शक्य पावले सांगण्यासाठी टीम दिलेल्या माहितीचा आढावा घेते." },
  { title: "प्रतिनिधी तुमच्याशी संपर्क साधतो.", text: "चौकशीबद्दल चर्चा करण्यासाठी आणि सहाय्य प्रक्रियेची माहिती देण्यासाठी प्रतिनिधी संपर्क साधतो." },
  { title: "आवश्यक असल्यास संबंधित कागदपत्रे मागितली जातात.", text: "कागदपत्रांची गरज असल्यास, अर्जासाठी कोणती कागदपत्रे लागू शकतात हे टीम सांगते." },
  { title: "लागू असल्यास, योग्य कर्जदात्याकडे अर्ज सादर करण्यासाठी सहाय्य केले जाते.", text: "Arthaverse अर्ज समन्वयित करण्यात मदत करू शकते; कर्जदाता स्वतःच्या पुनरावलोकनाच्या गरजा ठरवतो." },
  { title: "कर्जदाता अर्जाचे मूल्यमापन करतो.", text: "कर्जदाता स्वतःची धोरणे आणि निकषांनुसार अर्जाचे स्वतंत्रपणे मूल्यांकन करतो." },
  { title: "तुम्हाला प्रगतीविषयक अद्यतने मिळतात.", text: "सहाय्य प्रक्रियेतील टप्पे पुढे जात असताना तुम्हाला अद्यतने मिळू शकतात." },
  { title: "कर्जदाता अंतिम निर्णय आणि वितरण प्रक्रियेची माहिती देतो.", text: "कर्जदाता निर्णयाची आणि मंजुरी असल्यास, वितरणाच्या अटी व प्रक्रियेची माहिती देतो." },
];

type HeroLanguage = "en" | "mr";

const HERO_LOANS = [
  { slug: "home-loan", en: "Home Loan", mr: "गृहकर्ज", color: "#9c3d22" },
  { slug: "car-loan", en: "Car Loan", mr: "वाहन कर्ज", color: "#1d5fb8" },
  { slug: "education-loan", en: "Education Loan", mr: "शिक्षण कर्ज", color: "#6b3a9e" },
  { slug: "business-loan", en: "Business Loan", mr: "व्यवसाय कर्ज", color: "#8a2456" },
] as const;

const HERO_COPY = {
  en: {
    eyebrow: "Direct Selling Agent · Loan Assistance",
    tagline: TAGLINE,
    short: "Explore loan options and get practical guidance through the application process.",
    long: "Arthaverse Financial Services helps you understand financial products and receive application assistance with banks and NBFCs.",
    explore: "Explore Loan Options",
    emi: "Calculate EMI",
    eligibility: "Check Loan Eligibility",
    credit: "Credit Score Assistance",
    contact: "Contact Us",
    disclaimer: "Arthaverse is not a bank or NBFC. Approval and disbursement are decided only by the lender.",
  },
  mr: {
    eyebrow: "थेट विक्री प्रतिनिधी · कर्ज सहाय्य",
    tagline: "चला, आपले उद्याचे जग अधिक चांगले घडवूया",
    short: "कर्जाचे पर्याय समजून घ्या आणि अर्ज प्रक्रियेसाठी मार्गदर्शन मिळवा.",
    long: "Arthaverse Financial Services बँका आणि NBFC यांच्या आर्थिक उत्पादनांची माहिती आणि अर्ज प्रक्रियेत सहाय्य देते.",
    explore: "कर्जाचे पर्याय पहा",
    emi: "EMI मोजा",
    eligibility: "कर्ज पात्रता पहा",
    credit: "क्रेडिट स्कोअर सहाय्य",
    contact: "संपर्क करा",
    disclaimer: "Arthaverse बँक किंवा NBFC नाही. मंजुरी आणि वितरणाचा निर्णय फक्त कर्जदाता घेतो.",
  },
} satisfies Record<HeroLanguage, Record<string, string>>;

function HeroLanguageToggle({ language, onChange }: { language: HeroLanguage; onChange: (value: HeroLanguage) => void }) {
  return (
    <div role="group" aria-label="Choose language" className="inline-flex items-center rounded-full border border-gold/45 bg-primary-foreground/10 p-1 text-sm">
      <button type="button" aria-pressed={language === "en"} onClick={() => onChange("en")} className={`min-h-10 rounded-full px-3 font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${language === "en" ? "bg-gold text-primary" : "text-primary-foreground"}`}>EN</button>
      <button type="button" aria-pressed={language === "mr"} onClick={() => onChange("mr")} className={`min-h-10 rounded-full px-3 font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${language === "mr" ? "bg-gold text-primary" : "text-primary-foreground"}`}>मराठी</button>
    </div>
  );
}

function HeroCoin({ language, loanIndex, flipped, onTap }: { language: HeroLanguage; loanIndex: number; flipped: boolean; onTap: () => void }) {
  const loan = loanIndex >= 0 ? (HERO_LOANS[loanIndex] ?? null) : null;
  const color = loan?.color ?? "#0d7358";
  const title = loan ? loan[language] : language === "en" ? "A" : "अ";
  const hint = loan ? (language === "en" ? "Tap to change loan" : "कर्जाचा पर्याय बदलण्यासाठी स्पर्श करा") : language === "en" ? "Touch the coin" : "नाण्याला स्पर्श करा";
  const accessibleName = loan ? (language === "en" ? `Select next loan. Current: ${loan.en}` : `पुढील कर्ज निवडा. सध्याचा पर्याय: ${loan.mr}`) : language === "en" ? "Touch the coin to explore loan options" : "कर्जाचे पर्याय पाहण्यासाठी नाण्याला स्पर्श करा";

  return (
    <div className="flex flex-col items-center">
      <style>{`@keyframes arthaverse-coin-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}.arthaverse-coin-float{animation:arthaverse-coin-float 5s ease-in-out infinite}@media(prefers-reduced-motion:reduce){.arthaverse-coin-float{animation:none}}`}</style>
      <button
        type="button"
        aria-label={accessibleName}
        aria-live="polite"
        onClick={onTap}
        className="arthaverse-coin-float relative aspect-square w-[min(300px,calc(100vw-2rem))] touch-manipulation rounded-full border-[8px] border-[#f1d174] bg-[#aa8539] p-[5px] shadow-[0_24px_55px_rgba(0,0,0,0.28),inset_0_0_0_2px_rgba(255,238,171,0.85)] motion-reduce:animate-none [perspective:1200px] sm:w-[340px] md:w-[380px] lg:w-[440px]"
      >
        <span className={`relative block size-full rounded-full border-[3px] border-[#f7e5a0] shadow-[inset_0_5px_18px_rgba(255,255,255,0.22),inset_0_-10px_22px_rgba(0,0,0,0.2)] transition-transform duration-[1100ms] ease-in-out motion-reduce:transition-none [transform-style:preserve-3d] ${flipped ? "[transform:rotateY(180deg)]" : ""}`}>
          <span style={{ backgroundColor: color }} className="absolute inset-0 flex flex-col items-center justify-center rounded-full px-7 text-center text-[#fff6d8] transition-colors duration-[1100ms] ease-in-out motion-reduce:transition-none [backface-visibility:hidden]">
            <span className="font-display text-6xl font-semibold leading-none sm:text-7xl">{title}</span>
            <span className="mt-4 text-xs font-semibold tracking-[0.16em] uppercase sm:text-sm">{hint}</span>
          </span>
          <span style={{ backgroundColor: color }} className="absolute inset-0 flex flex-col items-center justify-center rounded-full px-7 text-center text-[#fff6d8] transition-colors duration-[1100ms] ease-in-out motion-reduce:transition-none [backface-visibility:hidden] [transform:rotateY(180deg)]">
            <span className="font-display text-3xl leading-tight font-semibold sm:text-4xl">{title}</span>
            <span className="mt-4 text-xs font-semibold tracking-[0.16em] uppercase sm:text-sm">{hint}</span>
          </span>
        </span>
      </button>
      <div aria-hidden="true" className="mt-5 flex items-center gap-2.5">
        {HERO_LOANS.map((item, index) => <span key={item.en} className={`size-2.5 rounded-full border border-gold/80 transition-colors duration-300 ${loanIndex === index ? "bg-gold" : "bg-transparent"}`} />)}
      </div>
    </div>
  );
}

function WhyBenefits() {
  const scroller = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const updateActive = () => {
    const element = scroller.current;
    if (!element) return;
    const containerRect = element.getBoundingClientRect();
    const center = containerRect.left + element.clientWidth / 2;
    let nearest = 0;
    let distance = Number.POSITIVE_INFINITY;
    Array.from(element.children).forEach((child, index) => {
      const card = child as HTMLElement;
      const cardCenter = card.getBoundingClientRect().left + card.offsetWidth / 2;
      if (Math.abs(cardCenter - center) < distance) {
        nearest = index;
        distance = Math.abs(cardCenter - center);
      }
    });
    setActive(nearest);
  };
  const goTo = (index: number) => {
    const element = scroller.current;
    const card = element?.children[index] as HTMLElement | undefined;
    if (!element || !card) return;
    element.scrollTo({
      left: element.scrollLeft + card.getBoundingClientRect().left - element.getBoundingClientRect().left - (element.clientWidth - card.offsetWidth) / 2,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  };

  return (
    <>
      <div className="hidden gap-x-8 gap-y-10 sm:grid-cols-2 sm:grid lg:grid-cols-4">
        {WHY.map((w) => (
          <div key={w.title}>
            <w.icon className="size-8 text-warning" aria-hidden />
            <h3 className="mt-3 font-sans text-lg font-semibold text-primary">{w.title}</h3>
            <p className="mt-1.5 text-[0.95rem] text-muted-foreground">{w.text}</p>
          </div>
        ))}
      </div>
      <div
        ref={scroller}
        onScroll={updateActive}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain pb-3 [scrollbar-width:thin] sm:hidden"
        aria-label="Why choose Arthaverse benefits"
      >
        {WHY.map((w) => (
          <article key={w.title} className="w-[min(82vw,20rem)] shrink-0 snap-center rounded-2xl border border-border bg-card p-5 shadow-sm">
            <w.icon className="size-8 text-warning" aria-hidden />
            <h3 className="mt-3 font-sans text-lg font-semibold text-primary">{w.title}</h3>
            <p className="mt-1.5 text-[0.95rem] text-muted-foreground">{w.text}</p>
          </article>
        ))}
      </div>
      <nav aria-label="Choose a benefit" className="mt-2 flex flex-wrap justify-center gap-1 sm:hidden">
        {WHY.map((w, index) => (
          <button key={w.title} type="button" aria-label={`Show benefit: ${w.title}`} aria-current={active === index ? "true" : undefined} onClick={() => goTo(index)} className="grid size-10 place-items-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold">
            <span aria-hidden className={`size-2.5 rounded-full transition-colors ${active === index ? "bg-primary" : "bg-primary/25"}`} />
          </button>
        ))}
      </nav>
    </>
  );
}

function LoanJourney() {
  const timelineRef = useRef<HTMLDivElement>(null);
  const desktopPathRef = useRef<SVGPathElement>(null);
  const mobilePathRef = useRef<SVGPathElement>(null);
  const isMobileRef = useRef(false);
  const [progress, setProgress] = useState(0);
  const progressRef = useRef(0);
  const [train, setTrain] = useState({ x: 0, y: 0, angle: 0 });
  const [isMobile, setIsMobile] = useState(false);
  const [selectedStep, setSelectedStep] = useState<number | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 767px)");
    const updateLayout = () => {
      isMobileRef.current = media.matches;
      setIsMobile(media.matches);
    };
    updateLayout();
    media.addEventListener("change", updateLayout);
    return () => media.removeEventListener("change", updateLayout);
  }, []);

  useEffect(() => {
    const element = timelineRef.current;
    if (!element) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const moveTrain = (amount: number) => {
      const path = isMobileRef.current ? mobilePathRef.current : desktopPathRef.current;
      if (!path) return;
      const length = path.getTotalLength();
      const distance = amount * length;
      const point = path.getPointAtLength(distance);
      const next = path.getPointAtLength(Math.min(length, distance + 2));
      setTrain({ x: point.x, y: point.y, angle: (Math.atan2(next.y - point.y, next.x - point.x) * 180) / Math.PI });
    };
    if (reducedMotion) {
      progressRef.current = 1;
      setProgress(1);
      moveTrain(1);
      return;
    }
    let frame = 0;
    const updateProgress = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = element.getBoundingClientRect();
        const viewport = window.innerHeight;
        const amount = Math.max(0, Math.min(1, (viewport * 0.8 - rect.top) / (rect.height + viewport * 0.6)));
        const next = Math.max(progressRef.current, amount);
        progressRef.current = next;
        setProgress(next);
        moveTrain(next);
      });
    };
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, [isMobile]);

  const desktopTrack = "M 166 32 H 834 C 900 32 900 212 834 212 H 166 C 100 212 100 393 166 393 H 834";
  const mobileTrack = "M 20 22 V 900";
  const selected = selectedStep === null ? null : (STEPS[selectedStep] ?? null);
  const positions = [
    "md:row-start-1 md:col-start-1", "md:row-start-1 md:col-start-2", "md:row-start-1 md:col-start-3",
    "md:row-start-2 md:col-start-3", "md:row-start-2 md:col-start-2", "md:row-start-2 md:col-start-1",
    "md:row-start-3 md:col-start-1", "md:row-start-3 md:col-start-2", "md:row-start-3 md:col-start-3",
  ];

  return (
    <div className="mx-auto max-w-5xl">
      <div ref={timelineRef} role="list" aria-label="Loan assistance process" className="relative grid grid-cols-1 py-3 md:grid-cols-3 md:auto-rows-[minmax(188px,auto)]">
      <svg aria-hidden="true" className="pointer-events-none absolute inset-0 hidden h-full w-full overflow-visible md:block" viewBox="0 0 1000 564" preserveAspectRatio="none">
        <path d={desktopTrack} fill="none" stroke="hsl(var(--gold))" strokeOpacity="0.24" strokeWidth="4" strokeLinecap="round" />
        <path ref={desktopPathRef} d={desktopTrack} fill="none" pathLength="1" stroke="hsl(var(--gold))" strokeWidth="4" strokeLinecap="round" strokeDasharray="1" strokeDashoffset={1 - progress} />
        <g transform={`translate(${train.x} ${train.y}) rotate(${train.angle})`} style={{ opacity: progress > 0 ? 1 : 0 }}>
          <rect x="-17" y="-9" width="30" height="18" rx="5" fill="hsl(var(--primary))" stroke="hsl(var(--gold))" strokeWidth="2" />
          <path d="M 13 -5 L 20 0 L 13 5 Z" fill="hsl(var(--gold))" />
          <circle cx="-9" cy="10" r="2.5" fill="hsl(var(--gold))" /><circle cx="7" cy="10" r="2.5" fill="hsl(var(--gold))" />
        </g>
      </svg>
      <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-10 overflow-visible md:hidden" viewBox="0 0 40 1000" preserveAspectRatio="none">
        <path d={mobileTrack} fill="none" stroke="hsl(var(--gold))" strokeOpacity="0.24" strokeWidth="4" strokeLinecap="round" />
        <path ref={mobilePathRef} d={mobileTrack} fill="none" pathLength="1" stroke="hsl(var(--gold))" strokeWidth="4" strokeLinecap="round" strokeDasharray="1" strokeDashoffset={1 - progress} />
        <g transform={`translate(${train.x} ${train.y}) rotate(${train.angle})`} style={{ opacity: progress > 0 ? 1 : 0 }}>
          <rect x="-17" y="-9" width="30" height="18" rx="5" fill="hsl(var(--primary))" stroke="hsl(var(--gold))" strokeWidth="2" />
          <path d="M 13 -5 L 20 0 L 13 5 Z" fill="hsl(var(--gold))" />
          <circle cx="-9" cy="10" r="2.5" fill="hsl(var(--gold))" /><circle cx="7" cy="10" r="2.5" fill="hsl(var(--gold))" />
        </g>
      </svg>
      {STEPS.map((step, index) => {
        const arrived = progress >= index / (STEPS.length - 1);
        return (
          <div role="listitem" key={step.title} className={`relative z-10 grid min-h-40 grid-cols-[2.5rem_minmax(0,1fr)] items-start gap-x-4 pb-5 last:pb-0 md:min-h-[188px] md:gap-x-4 md:pb-5 ${positions[index]}`}>
            <button
              type="button"
              aria-label={`Station ${index + 1}: ${step.title}`}
              aria-expanded={selectedStep === index}
              aria-controls="loan-journey-details"
              onClick={() => setSelectedStep(selectedStep === index ? null : index)}
              className={`relative z-20 flex size-10 items-center justify-center rounded-full border-2 font-display text-lg font-semibold transition-all duration-500 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 md:mx-auto md:size-12 ${arrived && progress > 0 || selectedStep === index ? "scale-105 border-gold bg-primary text-gold shadow-[0_0_20px_rgba(204,166,89,0.42)]" : "border-gold/50 bg-card text-muted-foreground hover:border-gold hover:text-primary"}`}
            >
              {index + 1}
            </button>
            <div className={`rounded-xl border p-4 transition-all duration-500 motion-reduce:transition-none md:mx-1 md:p-4 ${arrived && progress > 0 ? "border-gold/45 bg-card shadow-[0_8px_24px_rgba(16,39,63,0.08)]" : "border-border bg-card/80"}`}>
              <div className="flex items-start gap-2.5">
                <step.icon className="mt-0.5 size-5 shrink-0 text-warning" aria-hidden />
                <p className={`font-sans text-base font-semibold leading-snug transition-colors duration-500 motion-reduce:transition-none md:text-lg ${arrived && progress > 0 || selectedStep === index ? "text-primary" : "text-muted-foreground"}`}>{step.title}</p>
              </div>
            </div>
          </div>
        );
      })}
      </div>
      <div id="loan-journey-details" aria-live="polite" className={`relative z-10 mx-1 mt-1 overflow-hidden rounded-2xl border border-gold/45 bg-card shadow-[0_12px_32px_rgba(16,39,63,0.1)] transition-all duration-300 motion-reduce:transition-none ${selectedStep === null ? "max-h-0 -translate-y-1 border-transparent p-0 opacity-0" : "max-h-48 p-5 opacity-100 sm:p-6"}`}>
        {selectedStep !== null && selected && (
          <>
            <p className="text-xs font-semibold tracking-[0.18em] text-warning uppercase">Station {selectedStep + 1}</p>
            <h3 className="mt-1 font-sans text-lg font-semibold text-primary">{selected.title}</h3>
            <p className="mt-2 text-[0.95rem] leading-relaxed text-muted-foreground">{selected.text}</p>
          </>
        )}
      </div>
    </div>
  );
}

function MobileProcessJourney({ language }: { language: HeroLanguage }) {
  const ref = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const progressRef = useRef(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      progressRef.current = 1;
      setProgress(1);
      return;
    }
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = el.getBoundingClientRect();
        const amount = Math.max(0, Math.min(1, (window.innerHeight * 0.78 - rect.top) / (rect.height + window.innerHeight * 0.55)));
        const next = Math.max(progressRef.current, amount);
        progressRef.current = next;
        setProgress(next);
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <div ref={ref} aria-label="Loan assistance process" className="relative isolate space-y-3 py-3 md:hidden">
      <div aria-hidden className="pointer-events-none absolute top-0 bottom-0 left-1/2 w-px -translate-x-1/2 bg-gold/25">
        <span className="block w-full origin-top bg-gold transition-[height] duration-500 ease-out motion-reduce:transition-none" style={{ height: `${progress * 100}%` }} />
      </div>
      {STEPS.map((step, index) => {
        const open = index === 0 || progress >= index / (STEPS.length - 1);
        const copy = language === "mr" ? (MOBILE_STEPS_MR[index] ?? step) : step;
        return (
          <article
            key={step.title}
            aria-hidden={!open}
            className={`relative z-10 mx-auto flex min-h-32 w-full max-w-xl flex-col items-center justify-center rounded-2xl border bg-card px-5 py-4 text-center transition-[opacity,transform,border-color,box-shadow] duration-500 ease-out motion-reduce:transition-none ${open ? "scale-100 border-gold/50 opacity-100 shadow-[0_8px_24px_rgba(16,39,63,0.1)]" : "scale-[0.94] border-border opacity-0 shadow-none"}`}
            style={{ transitionDelay: open && index > 0 ? "160ms" : "0ms" }}
          >
            <div className="flex items-center justify-center gap-2">
              <step.icon className="size-5 shrink-0 text-warning" aria-hidden />
              <h3 className="text-base font-semibold leading-snug text-primary">{copy.title}</h3>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{copy.text}</p>
          </article>
        );
      })}
    </div>
  );
}

function MobileFinancialTools() {
  const [amount, setAmount] = useState(1_000_000);
  const [income, setIncome] = useState(60_000);
  const [scoreVisible, setScoreVisible] = useState(false);
  const scoreRef = useRef<HTMLDivElement>(null);
  const emi = calculateEmi(amount, 9, 120);
  const eligibility = estimateEligibility({ monthlyIncome: income, existingEmis: 0, annualRatePct: 10, months: 120, employmentType: "Salaried" });

  useEffect(() => {
    const node = scoreRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        setScoreVisible(true);
        observer.disconnect();
      }
    }, { threshold: 0.35 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const principalShare = emi && emi.totalPayable > 0 ? (emi.principal / emi.totalPayable) * 100 : 0;
  const interestShare = 100 - principalShare;
  const gaugeLength = 141.4;

  return (
    <div className="-mx-4 overflow-x-auto overscroll-x-contain px-4 pb-4 snap-x snap-mandatory md:hidden" aria-label="Swipe between financial tools">
      <div className="flex w-max gap-3">
        <article className="flex min-h-[25rem] w-[min(84vw,22rem)] snap-center flex-col rounded-2xl border border-primary/15 bg-primary p-5 text-primary-foreground shadow-lg">
          <div className="flex items-center gap-2 text-gold"><Calculator className="size-5" aria-hidden /><h3 className="font-sans text-lg font-semibold">EMI Calculator</h3></div>
          <p className="mt-4 text-xs font-semibold tracking-wide text-primary-foreground/75 uppercase">Estimated monthly EMI</p>
          <p className="mt-1 font-display text-3xl font-semibold text-gold" aria-live="polite">{emi ? formatINR(emi.emi) : "—"}</p>
          <label htmlFor="home-mobile-emi-amount" className="mt-5 text-sm font-medium">Loan amount</label>
          <p className="mt-1 text-sm">{formatINR(amount)}</p>
          <Slider id="home-mobile-emi-amount" className="mt-2 min-h-11" aria-label="Loan amount for estimated EMI" min={100_000} max={20_000_000} step={50_000} value={[amount]} onValueChange={(value) => setAmount(value[0] ?? 1_000_000)} />
          <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-white/15" role="img" aria-label={`Estimated repayment share: ${Math.round(principalShare)} percent principal and ${Math.round(interestShare)} percent interest`}>
            <span className="block h-full rounded-full bg-gold transition-[width] duration-300" style={{ width: `${principalShare}%` }} />
          </div>
          <div className="mt-1 flex justify-between text-xs text-primary-foreground/75"><span>Principal {Math.round(principalShare)}%</span><span>Interest {Math.round(interestShare)}%</span></div>
          <p className="mt-3 text-xs leading-relaxed text-primary-foreground/75">Illustration at 9% annual interest for 10 years on a reducing balance. Fees and lender-specific terms may differ.</p>
          <Link to="/emi-calculator" className="mt-auto inline-flex min-h-11 items-center gap-1 pt-3 font-semibold text-gold underline-offset-4 hover:underline">Open tool <ArrowRight className="size-4" aria-hidden /></Link>
        </article>

        <article className="flex min-h-[25rem] w-[min(84vw,22rem)] snap-center flex-col rounded-2xl border border-emerald-700/20 bg-emerald-800 p-5 text-white shadow-lg">
          <div className="flex items-center gap-2 text-emerald-100"><Wallet className="size-5" aria-hidden /><h3 className="font-sans text-lg font-semibold">Loan Eligibility Estimator</h3></div>
          <p className="mt-4 text-xs font-semibold tracking-wide text-emerald-100/80 uppercase">Indicative loan amount</p>
          <p className="mt-1 font-display text-3xl font-semibold text-white" aria-live="polite">{eligibility ? formatINR(eligibility.indicativeAmount) : "—"}</p>
          <label htmlFor="home-mobile-eligibility-income" className="mt-5 text-sm font-medium">Monthly income</label>
          <p className="mt-1 text-sm">{formatINR(income)}</p>
          <Slider id="home-mobile-eligibility-income" className="mt-2 min-h-11 [&_[data-slot=range]]:bg-emerald-200 [&_[data-slot=thumb]]:border-emerald-100 [&_[data-slot=track]]:bg-white/25" aria-label="Monthly income for indicative eligibility" min={20_000} max={300_000} step={5_000} value={[income]} onValueChange={(value) => setIncome(value[0] ?? 60_000)} />
          <p className="mt-4 text-xs leading-relaxed text-emerald-50/85">Illustration assumes no existing EMIs, 10% annual interest, 10 years and a 50% income share. Lender criteria and actual eligibility vary.</p>
          <Link to="/loan-eligibility" className="mt-auto inline-flex min-h-11 items-center gap-1 pt-3 font-semibold text-white underline-offset-4 hover:underline">Open tool <ArrowRight className="size-4" aria-hidden /></Link>
        </article>

        <article ref={scoreRef} className="flex min-h-[25rem] w-[min(84vw,22rem)] snap-center flex-col items-center rounded-2xl border border-amber-300/50 bg-gradient-to-br from-amber-300 to-yellow-500 p-5 text-primary shadow-lg">
          <div className="flex w-full items-center gap-2"><Gauge className="size-5" aria-hidden /><h3 className="font-sans text-lg font-semibold">Credit Score Assistance</h3></div>
          <div className="relative mt-5 flex size-40 items-center justify-center" role="img" aria-label="Credit score scale from 300 to 900; no personal score is displayed">
            <svg viewBox="0 0 100 100" className="absolute inset-0 size-full -rotate-[135deg]" aria-hidden="true">
              <circle cx="50" cy="50" r="30" fill="none" stroke="rgba(16,39,63,.18)" strokeWidth="8" strokeDasharray={`${gaugeLength} 188.5`} strokeLinecap="round" />
              <circle cx="50" cy="50" r="30" fill="none" stroke="hsl(var(--primary))" strokeWidth="8" strokeDasharray={`${scoreVisible ? gaugeLength : 0} 188.5`} strokeLinecap="round" className="transition-[stroke-dasharray] duration-1000 ease-out motion-reduce:transition-none" />
            </svg>
            <span className="text-center"><span className="block text-3xl font-semibold">300–900</span><span className="text-xs">score range</span></span>
          </div>
          <p className="mt-3 text-center text-sm leading-relaxed">Learn what can influence a credit score and how to build healthy credit habits. This dial shows the general scale, not a personal score.</p>
          <p className="mt-3 text-center text-xs leading-relaxed text-primary/75">Credit scores are assigned by credit information companies and may vary by report and lender.</p>
          <Link to="/credit-score" className="mt-auto inline-flex min-h-11 items-center gap-1 pt-3 font-semibold underline-offset-4 hover:underline">Open tool <ArrowRight className="size-4" aria-hidden /></Link>
        </article>
      </div>
    </div>
  );
}

function Index() {
  const { posts } = Route.useLoaderData();
  const [heroLanguage, setHeroLanguage] = useState<HeroLanguage>("en");
  const [coinLoanIndex, setCoinLoanIndex] = useState(-1);
  const [coinFlipped, setCoinFlipped] = useState(false);
  const heroCopy = HERO_COPY[heroLanguage];
  const coinLoan = coinLoanIndex >= 0 ? (HERO_LOANS[coinLoanIndex] ?? null) : null;
  const heroAction = coinLoan ? (heroLanguage === "en" ? `Enquire about ${coinLoan.en}` : `${coinLoan.mr}बद्दल चौकशी करा`) : heroCopy.explore;
  const tapCoin = () => {
    setCoinLoanIndex((current) => (current + 1) % HERO_LOANS.length);
    setCoinFlipped((current) => !current);
  };

  return (
    <SiteLayout>
      <section lang={heroLanguage === "mr" ? "mr" : "en"} className="relative overflow-hidden bg-primary text-primary-foreground">
        <div className="container-page hidden items-center gap-10 py-14 md:py-20 lg:grid lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rise-in">
            <div className="mb-5 flex justify-end"><HeroLanguageToggle language={heroLanguage} onChange={setHeroLanguage} /></div>
            <p className="text-sm font-semibold tracking-[0.2em] text-gold uppercase">{heroCopy.eyebrow}</p>
            <h1 className="mt-4 text-4xl font-semibold sm:text-5xl lg:text-6xl">{heroCopy.tagline}</h1>
            <p className="mt-6 max-w-xl text-lg text-primary-foreground/85">
              {heroCopy.long}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild variant="gold" size="xl">
                {coinLoan ? <Link to="/loan-services/$slug" params={{ slug: coinLoan.slug }} hash="enquire">{heroAction} <ArrowRight aria-hidden /></Link> : <Link to="/loan-services">{heroAction} <ArrowRight aria-hidden /></Link>}
              </Button>
              <Button asChild variant="onDark" size="xl">
                <Link to="/emi-calculator">{heroCopy.emi}</Link>
              </Button>
              <Button asChild variant="onDark" size="xl">
                <Link to="/loan-eligibility">{heroCopy.eligibility}</Link>
              </Button>
            </div>
            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[0.95rem] font-medium">
              <Link to="/credit-score" className="text-gold underline-offset-4 hover:underline">
                {heroCopy.credit} →
              </Link>
              <Link to="/contact" className="text-gold underline-offset-4 hover:underline">
                {heroCopy.contact} →
              </Link>
            </div>
            <p className="mt-8 max-w-xl border-l-2 border-gold pl-4 text-sm text-primary-foreground/70">{heroCopy.disclaimer}</p>
          </div>
          <HeroCoin language={heroLanguage} loanIndex={coinLoanIndex} flipped={coinFlipped} onTap={tapCoin} />
        </div>
        <div className="container-page py-8 lg:hidden">
          <h1 className="text-3xl leading-tight font-semibold sm:text-4xl">{heroCopy.tagline}</h1>
          <div className="mt-3 flex justify-end"><HeroLanguageToggle language={heroLanguage} onChange={setHeroLanguage} /></div>
          <div className="mt-5"><HeroCoin language={heroLanguage} loanIndex={coinLoanIndex} flipped={coinFlipped} onTap={tapCoin} /></div>
          <p className="mt-5 text-lg leading-relaxed text-primary-foreground/90">{heroCopy.short}</p>
          <div className="mt-5 grid gap-3">
            <Button asChild variant="gold" size="xl" className="w-full">
              {coinLoan ? <Link to="/loan-services/$slug" params={{ slug: coinLoan.slug }} hash="enquire">{heroAction} <ArrowRight aria-hidden /></Link> : <Link to="/loan-services">{heroAction} <ArrowRight aria-hidden /></Link>}
            </Button>
            <Button asChild variant="onDark" size="xl" className="w-full">
              <Link to="/emi-calculator">{heroCopy.emi}</Link>
            </Button>
          </div>
          <p className="mt-5 text-[0.95rem] leading-relaxed text-primary-foreground/80">{heroCopy.long}</p>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[0.95rem] font-medium">
            <Link to="/loan-eligibility" className="min-h-11 inline-flex items-center text-gold underline-offset-4 hover:underline">{heroCopy.eligibility}</Link>
            <Link to="/credit-score" className="min-h-11 inline-flex items-center text-gold underline-offset-4 hover:underline">{heroCopy.credit}</Link>
            <Link to="/contact" className="min-h-11 inline-flex items-center text-gold underline-offset-4 hover:underline">{heroCopy.contact}</Link>
          </div>
          <p className="mt-4 border-l-2 border-gold pl-4 text-sm text-primary-foreground/75">{heroCopy.disclaimer}</p>
        </div>
      </section>

      <Section>
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="Who we are" title="A guide between you and the lender" />
            <p>
              Arthaverse Financial Services is a <strong>Direct Selling Agent (DSA)</strong>. A DSA connects people who need
              a loan with banks and Non-Banking Financial Companies (NBFCs), and helps them through the application.
            </p>
            <p className="mt-4">
              We explain the loan categories available, tell you which documents are usually needed, and coordinate your
              application with a relevant lender. For many customers, having someone to explain the process and handle the
              follow-up saves time and avoids confusion.
            </p>
            <Button asChild variant="link" className="mt-4 h-auto p-0 text-base">
              <Link to="/about">
                More about Arthaverse <ArrowRight aria-hidden />
              </Link>
            </Button>
          </div>
          <div className="space-y-4">
            <DisclaimerNote />
            <div className="rounded-xl border border-border bg-card p-5">
              <h3 className="font-sans text-lg font-semibold text-primary">How you can start</h3>
              <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-[0.95rem]">
                <li>Read about the loan category that fits your need.</li>
                <li>Try the EMI calculator to see what the instalment could look like.</li>
                <li>Send a short enquiry and our team will contact you.</li>
              </ol>
            </div>
          </div>
        </div>
      </Section>

      <Section tone="soft">
        <SectionHeading eyebrow="Loan services" title="Loan Categories" intro="Choose a category to read what it is, who can apply, the documents usually needed and how we assist." />
        <div className="grid auto-rows-fr grid-cols-1 gap-3 min-[360px]:grid-cols-2 sm:gap-5 lg:grid-cols-4 lg:gap-6">
          {LOANS.map((l) => (
            <LoanCard key={l.slug} loan={l} compactOnMobile />
          ))}
        </div>
      </Section>

      <Section>
        <SectionHeading eyebrow="Why Arthaverse" title="Why choose Arthaverse?" />
        <WhyBenefits />
      </Section>

      <Section tone="soft">
        <SectionHeading eyebrow="The process" title="How the loan assistance process works" intro="Approval and disbursement depend entirely on the lender. Here is what happens along the way." />
        <div className="hidden md:block"><LoanJourney /></div>
        <MobileProcessJourney language={heroLanguage} />
      </Section>

      <Section>
        <SectionHeading eyebrow="Financial tools" title="Plan before you apply" intro="Move the sliders to see an estimated EMI straight away." />
        <EmiCalculator compact />
        <div className="mt-8 hidden gap-5 sm:grid-cols-3 md:grid">
          {(
            [
              { to: "/emi-calculator", title: "EMI Calculator", text: "Full calculator with principal and interest breakup." },
              { to: "/loan-eligibility", title: "Loan Eligibility Estimator", text: "An indicative idea of what your income may support." },
              { to: "/credit-score", title: "Credit Score Assistance", text: "What a CIBIL score is and how to look after it." },
            ] as const
          ).map((t) => (
            <Link key={t.to} to={t.to} className="group rounded-xl border border-border bg-card p-5 transition-colors hover:border-gold">
              <Calculator className="size-6 text-warning" aria-hidden />
              <h3 className="mt-3 font-sans text-lg font-semibold text-primary">{t.title}</h3>
              <p className="mt-1 text-[0.95rem] text-muted-foreground">{t.text}</p>
              <span className="mt-3 inline-flex items-center gap-1 font-semibold text-primary group-hover:underline">
                Open tool <ArrowRight className="size-4" aria-hidden />
              </span>
            </Link>
          ))}
        </div>
        <MobileFinancialTools />
      </Section>

      <Section tone="soft">
        <SectionHeading eyebrow="Knowledge centre" title="Latest financial news and updates" />
        {posts.length === 0 ? (
          <div className="rounded-xl border border-dashed border-input bg-card p-8 text-center">
            <p className="font-semibold text-primary">Articles are on their way.</p>
            <p className="mt-2 text-muted-foreground">
              Our team publishes only verified information with its source and date. New articles will appear here as soon as
              they are published.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-3">
            {posts.map((p) => (
              <article key={p.id} className="flex flex-col rounded-xl border border-border bg-card p-6">
                <p className="text-sm font-semibold text-warning">{p.category}</p>
                <h3 className="mt-2 text-xl font-semibold text-primary">{p.title}</h3>
                <p className="mt-2 text-[0.95rem] text-muted-foreground">{p.excerpt}</p>
                <p className="mt-3 text-sm text-muted-foreground">
                  {formatDate(p.published_at)} · {p.source_name ?? p.author ?? "Arthaverse"}
                </p>
                <Link to="/financial-knowledge/$slug" params={{ slug: p.slug }} className="mt-4 inline-flex min-h-11 items-center font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold">
                  Read More →
                </Link>
              </article>
            ))}
          </div>
        )}
        <Button asChild variant="outline" size="lg" className="mt-8">
          <Link to="/financial-knowledge">Visit the Knowledge Centre</Link>
        </Button>
      </Section>

      <Section>
        <SectionHeading eyebrow="FAQs" title="Frequently asked questions" />
        <FaqList items={FAQS.slice(0, 6)} allItems={FAQS} language={heroLanguage} />
        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild variant="outline" size="lg">
            <Link to="/faq">See all questions</Link>
          </Button>
          <ContactButtons />
        </div>
      </Section>

      <CtaBand />
    </SiteLayout>
  );
}

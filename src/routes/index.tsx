import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useId, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, BadgeCheck, Calculator, ClipboardList, FileCheck2, FileText, Gauge, Hand, Handshake, LayoutGrid, MessagesSquare, Search, Send, Smartphone, TrendingDown, Wallet, Waypoints } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ContactButtons, CtaBand, DisclaimerNote, FaqList, Section, SectionHeading } from "@/components/site/blocks";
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
    ).map((item) => "title" in item ? { title: "Arthaverse | Loan Assistance in Dhule" } : item),
  }),
  loader: () => listPosts({ data: { limit: 1000, page: 1 } }),
  component: Index,
});

type HomepagePost = Awaited<ReturnType<typeof listPosts>>["posts"][number];
type KnowledgeLanguage = "en" | "mr";

const KNOWLEDGE_LABELS: Record<KnowledgeLanguage, {
  articles: string;
  previous: string;
  next: string;
  source: string;
  readMore: string;
  of: string;
  emptyTitle: string;
  emptyDescription: string;
  categories: Record<string, string>;
}> = {
  en: {
    articles: "Knowledge centre articles",
    previous: "Previous articles",
    next: "Next articles",
    source: "Source:",
    readMore: "Read more",
    of: "of",
    emptyTitle: "Articles are on their way.",
    emptyDescription: "Our team publishes only verified information with its source and date. New articles will appear here as soon as they are published.",
    categories: {},
  },
  mr: {
    articles: "आर्थिक माहिती केंद्रातील लेख",
    previous: "मागील लेख",
    next: "पुढील लेख",
    source: "स्रोत:",
    readMore: "पुढे वाचा",
    of: "पैकी",
    emptyTitle: "लेख लवकरच उपलब्ध होतील.",
    emptyDescription: "आमची टीम स्रोत आणि तारखेसह पडताळलेली माहिती प्रकाशित करते. नवीन लेख प्रकाशित झाल्यावर येथे दिसतील.",
    categories: {
      "Home Loans": "गृहकर्ज",
      "Personal Loans": "वैयक्तिक कर्ज",
      "Business Loans": "व्यवसाय कर्ज",
      "Credit Score and CIBIL": "क्रेडिट स्कोअर आणि CIBIL",
      "RBI Updates": "RBI अद्यतने",
      "Government Schemes": "सरकारी योजना",
      "Loan Application Tips": "कर्ज अर्ज टिप्स",
      "Financial Literacy": "आर्थिक साक्षरता",
      "Balance Transfers": "कर्ज हस्तांतरण",
    },
  },
};

const KNOWLEDGE_PASTELS = ["#e7edf5", "#f5e9df", "#e6efe8", "#f0e8f2", "#f5efd9"];
const KNOWLEDGE_CATEGORY_PASTELS: Record<string, string> = {
  "Home Loans": "#e7edf5",
  "Personal Loans": "#f5e9df",
  "Business Loans": "#e6efe8",
  "Credit Score and CIBIL": "#f0e8f2",
  "RBI Updates": "#f5efd9",
  "Government Schemes": "#e7edf5",
  "Loan Application Tips": "#f5e9df",
  "Financial Literacy": "#e6efe8",
  "Balance Transfers": "#f0e8f2",
};

function KnowledgeCentre({ posts, language }: { posts: HomepagePost[]; language: KnowledgeLanguage }) {
  const labels = KNOWLEDGE_LABELS[language];
  const sectionRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [entered, setEntered] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setEntered(true);
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      setEntered(true);
      observer.disconnect();
    }, { threshold: 0.12 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const scrollToArticle = (index: number) => {
    const track = trackRef.current;
    const card = track?.querySelector<HTMLElement>(`[data-knowledge-index="${index}"]`);
    if (!track || !card) return;
    const distance = card.getBoundingClientRect().left - track.getBoundingClientRect().left;
    track.scrollTo({
      left: track.scrollLeft + distance,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  };

  const onTrackScroll = (track: HTMLDivElement) => {
    const cards = track.querySelectorAll<HTMLElement>("[data-knowledge-index]");
    if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 1) {
      setActiveIndex(Math.max(0, cards.length - 1));
      return;
    }
    const trackLeft = track.getBoundingClientRect().left;
    let nearestIndex = 0;
    let nearestDistance = Number.POSITIVE_INFINITY;
    cards.forEach((card, index) => {
      const distance = Math.abs(card.getBoundingClientRect().left - trackLeft);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestIndex = index;
      }
    });
    setActiveIndex(nearestIndex);
  };

  return (
    <div ref={sectionRef}>
      <div className="flex items-end justify-between gap-5">
        <SectionHeading eyebrow="Knowledge centre" title="Latest financial news and updates" />
        {posts.length > 1 && (
          <div className="mb-10 hidden shrink-0 items-center gap-2 sm:flex">
            <button
              type="button"
              aria-label={labels.previous}
              disabled={activeIndex === 0}
              onClick={() => scrollToArticle(Math.max(0, activeIndex - 1))}
              className="grid size-11 place-items-center rounded-full border border-primary/15 bg-card text-primary shadow-sm transition-colors hover:border-gold hover:bg-white disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              <ArrowLeft className="size-4" aria-hidden />
            </button>
            <button
              type="button"
              aria-label={labels.next}
              disabled={activeIndex >= posts.length - 1}
              onClick={() => scrollToArticle(Math.min(posts.length - 1, activeIndex + 1))}
              className="grid size-11 place-items-center rounded-full border border-primary/15 bg-card text-primary shadow-sm transition-colors hover:border-gold hover:bg-white disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              <ArrowRight className="size-4" aria-hidden />
            </button>
          </div>
        )}
      </div>
      {posts.length === 0 ? (
        <div className="rounded-xl border border-dashed border-input bg-card p-8 text-center">
          <p className="font-semibold text-primary">{labels.emptyTitle}</p>
          <p className="mt-2 text-muted-foreground">{labels.emptyDescription}</p>
        </div>
      ) : (
        <>
          <div
            ref={trackRef}
            role="region"
            aria-label={labels.articles}
            aria-roledescription="carousel"
            tabIndex={0}
            onKeyDown={(event) => {
              if (event.target !== event.currentTarget) return;
              if (event.key === "ArrowLeft" && activeIndex > 0) {
                event.preventDefault();
                scrollToArticle(activeIndex - 1);
              } else if (event.key === "ArrowRight" && activeIndex < posts.length - 1) {
                event.preventDefault();
                scrollToArticle(activeIndex + 1);
              }
            }}
            onScroll={(event) => onTrackScroll(event.currentTarget)}
            className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain px-5 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:gap-5 sm:px-0"
          >
            {posts.map((post, index) => (
              <article
                key={post.id}
                data-knowledge-index={index}
                role="group"
                aria-roledescription="slide"
                aria-label={`${index + 1} ${labels.of} ${posts.length}`}
                className={`flex min-h-[23rem] w-[80vw] max-w-[22rem] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-primary/10 bg-white shadow-[0_12px_30px_rgba(27,39,55,0.08)] motion-safe:transition-[transform,box-shadow] motion-safe:duration-300 motion-safe:hover:-translate-y-1 motion-safe:hover:shadow-[0_18px_38px_rgba(27,39,55,0.13)] md:w-[calc((100%_-_1.25rem)_/_2)] md:max-w-none xl:w-[calc((100%_-_2.5rem)_/_3)] ${entered ? "knowledge-card-enter" : ""}`}
                style={{ animationDelay: `${Math.min(index, 7) * 55}ms` }}
              >
                <div
                  className="flex min-h-24 items-center px-5 py-5 sm:px-6"
                  style={{ backgroundColor: KNOWLEDGE_CATEGORY_PASTELS[post.category] ?? KNOWLEDGE_PASTELS[index % KNOWLEDGE_PASTELS.length] }}
                >
                  <p className="font-sans text-sm font-semibold tracking-wide text-primary sm:text-base">
                    {labels.categories[post.category] ?? post.category}
                  </p>
                </div>
                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <h3 className="font-display text-xl leading-snug font-semibold text-primary sm:text-[1.35rem]">
                    {post.title}
                  </h3>
                  <p className="mt-3 flex-1 text-[0.95rem] leading-relaxed text-muted-foreground">{post.excerpt}</p>
                  <div className="mt-5 space-y-2 text-sm leading-relaxed text-muted-foreground">
                    <p>{formatDate(post.published_at)}</p>
                    <p className="break-words">
                      <span className="font-semibold text-primary">{labels.source}</span>{" "}
                      {post.source_name ?? post.author ?? "Arthaverse"}
                    </p>
                  </div>
                  <Link
                    to="/financial-knowledge/$slug"
                    params={{ slug: post.slug }}
                    className="mt-4 inline-flex min-h-11 w-fit items-center gap-1 font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                  >
                    {labels.readMore} <ArrowRight className="size-4" aria-hidden />
                  </Link>
                </div>
              </article>
            ))}
          </div>
          {posts.length > 1 && (
            <div className="mx-auto mt-5 h-1.5 w-28 overflow-hidden rounded-full bg-primary/10 sm:mt-6" role="progressbar" aria-label={labels.articles} aria-valuemin={1} aria-valuemax={posts.length} aria-valuenow={activeIndex + 1} aria-valuetext={`${activeIndex + 1} ${labels.of} ${posts.length}`}>
              <span className="block h-full rounded-full bg-gold transition-[width] duration-300" style={{ width: `${((activeIndex + 1) / posts.length) * 100}%` }} />
            </div>
          )}
        </>
      )}
    </div>
  );
}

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

function HeroCoin({
  language,
  loanIndex,
  frontIndex,
  backIndex,
  showingBack,
  flipping,
  showTapHint,
  onTap,
}: {
  language: HeroLanguage;
  loanIndex: number;
  frontIndex: number;
  backIndex: number;
  showingBack: boolean;
  flipping: boolean;
  showTapHint: boolean;
  onTap: () => void;
}) {
  const ringPathId = useId().replace(/:/g, "");
  const frontLoan = frontIndex >= 0 ? (HERO_LOANS[frontIndex] ?? null) : null;
  const backLoan = backIndex >= 0 ? (HERO_LOANS[backIndex] ?? null) : null;
  const frontTitle = frontLoan ? frontLoan[language] : language === "en" ? "A" : "अ";
  const backTitle = backLoan ? backLoan[language] : language === "en" ? "A" : "अ";
  const loan = loanIndex >= 0 ? (HERO_LOANS[loanIndex] ?? null) : null;
  const accessibleName = loan
    ? (language === "en" ? `Change loan. Current: ${loan.en}` : `कर्ज बदला. सध्याचा पर्याय: ${loan.mr}`)
    : language === "en" ? "Change loan" : "कर्ज बदला";

  return (
    <div className="flex flex-col items-center">
      <style>{`@keyframes arthaverse-coin-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}.arthaverse-coin-float{animation:arthaverse-coin-float 5s ease-in-out infinite}@keyframes arthaverse-tap-pulse{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.04);opacity:.88}}.arthaverse-tap-pulse{animation:arthaverse-tap-pulse 2.4s ease-in-out infinite}@keyframes arthaverse-ring-rotate{to{transform:rotate(360deg)}}.arthaverse-ring-text{animation:arthaverse-ring-rotate 24s linear infinite;transform-box:fill-box;transform-origin:center}@media(prefers-reduced-motion:reduce){.arthaverse-coin-float,.arthaverse-tap-pulse,.arthaverse-ring-text{animation:none}}`}</style>
      <button
        type="button"
        aria-label={accessibleName}
        aria-live="polite"
        aria-disabled={flipping}
        onClick={onTap}
        className="arthaverse-coin-float relative aspect-square w-[min(240px,calc(100vw-2rem))] touch-manipulation rounded-full border-[8px] border-[#f1d174] bg-[#aa8539] p-[5px] shadow-[0_24px_55px_rgba(0,0,0,0.28),inset_0_0_0_2px_rgba(255,238,171,0.85)] motion-reduce:animate-none [perspective:1200px] sm:w-[300px] lg:w-[340px]"
      >
        <span className={`relative block size-full rounded-full border-[3px] border-[#f7e5a0] shadow-[inset_0_5px_18px_rgba(255,255,255,0.22),inset_0_-10px_22px_rgba(0,0,0,0.2)] transition-transform duration-1000 ease-in-out motion-reduce:transition-none [transform-style:preserve-3d] ${showingBack ? "[transform:rotateY(180deg)]" : ""}`}>
          <span
            aria-hidden={showingBack}
            style={{ backgroundColor: frontLoan?.color ?? "#0b0b0b", backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}
            className="absolute inset-0 flex flex-col items-center justify-center rounded-full px-4 text-center text-[#fff6d8] [backface-visibility:hidden] [-webkit-backface-visibility:hidden] sm:px-7"
          >
            {!frontLoan && (
              <>
                <svg aria-hidden="true" viewBox="0 0 100 100" className="arthaverse-ring-text pointer-events-none absolute inset-0 size-full overflow-visible text-[#f1d174]">
                  <defs>
                    <path id={ringPathId} d="M50 50 m-39 0 a39 39 0 1 1 78 0 a39 39 0 1 1 -78 0" />
                  </defs>
                  <text className="fill-current font-sans text-[3.1px] font-semibold tracking-[0.12px]">
                    <textPath href={`#${ringPathId}`} textLength="235" lengthAdjust="spacing">
                      ARTHAVERSE FINANCIALS • LET&apos;S BUILD YOUR BETTER TOMORROW
                    </textPath>
                  </text>
                </svg>
                <img
                  src="/arthaverse-logo-mark.png"
                  alt=""
                  aria-hidden="true"
                  className="size-[68%] object-contain"
                />
              </>
            )}
            {showTapHint && (
              <span aria-hidden="true" className="arthaverse-tap-pulse absolute top-5 inline-flex items-center gap-1.5 rounded-full bg-[#f1d174] px-3 py-1 text-xs font-bold tracking-wide text-[#263238] shadow-sm">
                <Hand className="size-3.5" />
                {language === "mr" ? "टॅप करा" : "Tap"}
              </span>
            )}
            {frontLoan && <span className="font-display text-xl leading-tight font-semibold sm:text-2xl lg:text-3xl">{frontTitle}</span>}
          </span>
          <span
            aria-hidden={!showingBack}
            style={{ backgroundColor: backLoan?.color ?? "#0b0b0b", backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}
            className="absolute inset-0 flex flex-col items-center justify-center rounded-full px-4 text-center text-[#fff6d8] [backface-visibility:hidden] [-webkit-backface-visibility:hidden] [transform:rotateY(180deg)] sm:px-7"
          >
            <span className="font-display text-xl leading-tight font-semibold sm:text-2xl lg:text-3xl">{backTitle}</span>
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

function LoanJourney({ language }: { language: HeroLanguage }) {
  const [visibleSteps, setVisibleSteps] = useState<Set<number>>(() => new Set(STEPS.map((_, index) => index)));
  const [visibleArrows, setVisibleArrows] = useState<Set<number>>(() => new Set(STEPS.map((_, index) => index)));
  const [openStep, setOpenStep] = useState<number | null>(null);
  const stepsRef = useRef<Array<HTMLElement | null>>([]);

  useEffect(() => {
    const showAll = () => {
      const all = new Set(STEPS.map((_, index) => index));
      setVisibleSteps(all);
      setVisibleArrows(all);
    };
    if (typeof window.matchMedia !== "function" || typeof IntersectionObserver === "undefined") {
      showAll();
      return;
    }

    const desktopQuery = window.matchMedia("(min-width: 700px)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (desktopQuery.matches || motionQuery.matches) {
      showAll();
      return;
    }

    const queue: number[] = [];
    const queued = new Set<number>();
    const revealTimers: number[] = [];
    let queueTimer: number | null = null;
    const revealNext = () => {
      if (queueTimer !== null || queue.length === 0) return;
      const index = queue.shift();
      if (index === undefined) return;
      setVisibleArrows((current) => new Set(current).add(index));
      revealTimers.push(window.setTimeout(() => {
        setVisibleSteps((current) => new Set(current).add(index));
      }, 400));
      queueTimer = window.setTimeout(() => {
        queueTimer = null;
        revealNext();
      }, 250);
    };
    const thresholdInset = Math.round(window.innerHeight * 0.3);
    const observer = new IntersectionObserver((entries) => {
      entries
        .filter((entry) => entry.isIntersecting)
        .map((entry) => ({ entry, index: Number((entry.target as HTMLElement).dataset["processStep"]) }))
        .sort((a, b) => a.index - b.index)
        .forEach(({ entry, index }) => {
          if (!Number.isInteger(index) || queued.has(index)) return;
          queued.add(index);
          queue.push(index);
          observer.unobserve(entry.target);
        });
      revealNext();
    }, { threshold: 0, rootMargin: `0px 0px -${thresholdInset}px 0px` });

    setVisibleSteps(new Set());
    setVisibleArrows(new Set());
    const showAllOnDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) showAll();
    };
    const showAllForReducedMotion = (event: MediaQueryListEvent) => {
      if (event.matches) showAll();
    };
    desktopQuery.addEventListener("change", showAllOnDesktop);
    motionQuery.addEventListener("change", showAllForReducedMotion);
    stepsRef.current.forEach((step) => step && observer.observe(step));
    return () => {
      observer.disconnect();
      desktopQuery.removeEventListener("change", showAllOnDesktop);
      motionQuery.removeEventListener("change", showAllForReducedMotion);
      if (queueTimer !== null) window.clearTimeout(queueTimer);
      revealTimers.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  const positions = [
    "min-[700px]:row-start-1 min-[700px]:col-start-1", "min-[700px]:row-start-1 min-[700px]:col-start-2", "min-[700px]:row-start-1 min-[700px]:col-start-3",
    "min-[700px]:row-start-2 min-[700px]:col-start-3", "min-[700px]:row-start-2 min-[700px]:col-start-2", "min-[700px]:row-start-2 min-[700px]:col-start-1",
    "min-[700px]:row-start-3 min-[700px]:col-start-1", "min-[700px]:row-start-3 min-[700px]:col-start-2", "min-[700px]:row-start-3 min-[700px]:col-start-3",
  ];

  return (
    <div role="list" aria-label={language === "mr" ? "कर्ज सहाय्य प्रक्रिया" : "Loan assistance process"} className="mx-auto grid max-w-5xl grid-cols-1 py-2 min-[700px]:grid-cols-3 min-[700px]:auto-rows-[minmax(10rem,auto)] min-[700px]:gap-x-8 min-[700px]:gap-y-6">
      {STEPS.map((step, index) => {
        const visible = visibleSteps.has(index);
        const open = openStep === index;
        const copy = language === "mr" ? (MOBILE_STEPS_MR[index] ?? step) : step;
        const connector = index === 8 ? "none" : index === 2 || index === 5 ? "down" : index === 3 || index === 4 ? "left" : "right";
        const DesktopArrow = connector === "left" ? ArrowLeft : ArrowRight;
        const arrowVisible = visibleArrows.has(index);
        const arrowMotion = `stroke-[1.35] motion-safe:transition-[transform,opacity] motion-safe:duration-[400ms] motion-safe:ease-out ${arrowVisible ? "motion-safe:scale-100 motion-safe:opacity-100" : "motion-safe:scale-0 motion-safe:opacity-0"}`;
        const descriptionId = `loan-process-step-${index}-description`;

        return (
          <div
            key={step.title}
            role="listitem"
            data-process-step={index}
            className={`relative pb-6 min-[700px]:pb-0 ${positions[index]}`}
          >
            <span
              ref={(element) => { stepsRef.current[index] = element; }}
              data-process-step={index}
              aria-hidden="true"
              className="pointer-events-none absolute left-0 top-0 size-px"
            />
            <button
              type="button"
              aria-expanded={open}
              aria-controls={descriptionId}
              onClick={() => setOpenStep((current) => current === index ? null : index)}
              className={`flex h-full min-h-12 w-full flex-col rounded-xl border px-5 py-3 text-left motion-safe:transition-[opacity,transform,background-color,border-color] motion-safe:duration-[400ms] motion-safe:ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 ${index === STEPS.length - 1 ? "border-primary bg-primary text-primary-foreground" : "border-primary/20 bg-white text-primary"} ${visible ? "motion-safe:translate-y-0 motion-safe:opacity-100" : "motion-safe:translate-y-3 motion-safe:opacity-0"}`}
            >
              <span className="flex min-h-6 w-full items-center justify-between gap-4">
                <span className={`font-sans text-base font-semibold leading-snug sm:text-lg ${index === STEPS.length - 1 ? "text-primary-foreground" : "text-primary"}`}>{copy.title}</span>
                <span aria-hidden="true" className={`shrink-0 font-sans text-2xl font-normal leading-none ${index === STEPS.length - 1 ? "text-gold" : "text-warning"}`}>{open ? "−" : "+"}</span>
              </span>
              <span
                id={descriptionId}
                aria-hidden={!open}
                className={`grid w-full overflow-hidden motion-safe:transition-[grid-template-rows,opacity] motion-safe:duration-300 motion-safe:ease-out motion-reduce:transition-none ${open ? "mt-2 grid-rows-[1fr] opacity-100" : "mt-0 grid-rows-[0fr] opacity-0"}`}
              >
                <span className="overflow-hidden">
                  <span className={`block text-sm leading-relaxed sm:text-[0.95rem] ${index === STEPS.length - 1 ? "text-primary-foreground/80" : "text-muted-foreground"}`}>{copy.text}</span>
                </span>
              </span>
            </button>
            {connector !== "none" && (
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute z-20 flex items-center justify-center text-gold min-[700px]:h-6 min-[700px]:w-8 ${connector === "left" ? "bottom-0 left-1/2 h-6 w-6 -translate-x-1/2 min-[700px]:bottom-auto min-[700px]:left-auto min-[700px]:right-full min-[700px]:top-1/2 min-[700px]:h-6 min-[700px]:w-8 min-[700px]:translate-x-0 min-[700px]:-translate-y-1/2" : connector === "down" ? "bottom-0 left-1/2 h-6 w-6 -translate-x-1/2 min-[700px]:top-full min-[700px]:bottom-auto" : "bottom-0 left-1/2 h-6 w-6 -translate-x-1/2 min-[700px]:bottom-auto min-[700px]:left-full min-[700px]:top-1/2 min-[700px]:h-6 min-[700px]:w-8 min-[700px]:translate-x-0 min-[700px]:-translate-y-1/2"}`}
              >
                {connector === "down" ? (
                  <ArrowDown className={`size-full origin-top ${arrowMotion}`} />
                ) : (
                  <>
                    <ArrowDown className={`size-full origin-top min-[700px]:hidden ${arrowMotion}`} />
                    <DesktopArrow className={`hidden size-full ${connector === "left" ? "origin-right" : "origin-left"} min-[700px]:block ${arrowMotion}`} />
                  </>
                )}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
function Index() {
  const { posts } = Route.useLoaderData();
  const [heroLanguage, setHeroLanguage] = useState<HeroLanguage>("en");
  const [showTapHint, setShowTapHint] = useState(true);
  const coinStateRef = useRef({ frontIndex: -1, backIndex: -1, showingBack: false, selectedIndex: -1, flipping: false });
  const [coinState, setCoinState] = useState(coinStateRef.current);
  const coinUnlockTimer = useRef<number | null>(null);
  const coinLoanIndex = coinState.selectedIndex;
  const heroCopy = HERO_COPY[heroLanguage];
  const coinLoan = coinLoanIndex >= 0 ? (HERO_LOANS[coinLoanIndex] ?? null) : null;
  const heroAction = coinLoan ? (heroLanguage === "en" ? `Enquire about ${coinLoan.en}` : `${coinLoan.mr}बद्दल चौकशी करा`) : heroCopy.explore;
  const mobileCalculatorExamples = heroLanguage === "en" ? {
    title: "Financial tools",
    intro: "Estimate your EMI, check eligibility and plan a prepayment.",
    viewAll: "View all calculators",
    example: "Illustrative example",
    emi: "EMI Calculator",
    emiCaption: "Principal and interest, a month",
    eligibility: "Loan Eligibility",
    eligibilityCaption: "Indicative amount at ₹60,000 monthly income",
    prepayment: "Prepayment",
    prepaymentCaption: "Estimated interest saved with early payments",
  } : {
    title: "आर्थिक साधने",
    intro: "तुमचा EMI अंदाजित करा, पात्रता तपासा आणि आगाऊ परतफेडीचे नियोजन करा.",
    viewAll: "सर्व कॅल्क्युलेटर पहा",
    example: "उदाहरणार्थ अंदाज",
    emi: "EMI कॅल्क्युलेटर",
    emiCaption: "मासिक मुद्दल आणि व्याज",
    eligibility: "कर्ज पात्रता",
    eligibilityCaption: "₹६०,००० मासिक उत्पन्नावर अंदाजित रक्कम",
    prepayment: "आगाऊ परतफेड",
    prepaymentCaption: "आगाऊ भरण्याने अंदाजित व्याज बचत",
  };
  const exampleEmi = calculateEmi(1_000_000, 9, 120)?.emi ?? 0;
  const exampleEligibility = estimateEligibility({ monthlyIncome: 60_000, existingEmis: 0, annualRatePct: 10, months: 120, employmentType: "Salaried" })?.indicativeAmount ?? 0;
  const examplePrepayment = (() => {
    const principal = 2_000_000;
    const ratePct = 9.5;
    const months = 15 * 12;
    const rate = ratePct / 1200;
    const emi = principal * rate * Math.pow(1 + rate, months) / (Math.pow(1 + rate, months) - 1);
    const interestFor = (lumpSum: number, extra: number) => {
      let balance = principal - lumpSum;
      let interest = 0;
      let elapsed = 0;
      while (balance > 0.01 && elapsed < 600) {
        const monthInterest = balance * rate;
        interest += monthInterest;
        balance = Math.max(0, balance + monthInterest - Math.min(balance + monthInterest, emi + extra));
        elapsed += 1;
      }
      return interest;
    };
    return interestFor(0, 0) - interestFor(150_000, 5_000);
  })();
  useEffect(() => () => {
    if (coinUnlockTimer.current !== null) window.clearTimeout(coinUnlockTimer.current);
  }, []);
  const tapCoin = () => {
    const current = coinStateRef.current;
    if (current.flipping) return;

    setShowTapHint(false);
    const nextIndex = (current.selectedIndex + 1) % HERO_LOANS.length;
    const showingBack = !current.showingBack;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const next = {
      frontIndex: showingBack ? current.frontIndex : nextIndex,
      backIndex: showingBack ? nextIndex : current.backIndex,
      showingBack,
      selectedIndex: nextIndex,
      flipping: !reducedMotion,
    };
    coinStateRef.current = next;
    setCoinState(next);

    if (!reducedMotion) {
      coinUnlockTimer.current = window.setTimeout(() => {
        const unlocked = { ...coinStateRef.current, flipping: false };
        coinStateRef.current = unlocked;
        setCoinState(unlocked);
        coinUnlockTimer.current = null;
      }, 1050);
    }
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
          <HeroCoin language={heroLanguage} loanIndex={coinLoanIndex} frontIndex={coinState.frontIndex} backIndex={coinState.backIndex} showingBack={coinState.showingBack} flipping={coinState.flipping} showTapHint={showTapHint} onTap={tapCoin} />
        </div>
        <div className="container-page py-8 lg:hidden">
          <h1 className="text-3xl leading-tight font-semibold sm:text-4xl">{heroCopy.tagline}</h1>
          <div className="mt-3 flex justify-end"><HeroLanguageToggle language={heroLanguage} onChange={setHeroLanguage} /></div>
          <div className="mt-5"><HeroCoin language={heroLanguage} loanIndex={coinLoanIndex} frontIndex={coinState.frontIndex} backIndex={coinState.backIndex} showingBack={coinState.showingBack} flipping={coinState.flipping} showTapHint={showTapHint} onTap={tapCoin} /></div>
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

      <Section tone="soft" className="pb-8 md:pb-10">
        <div lang={heroLanguage === "mr" ? "mr" : "en"}>
        <SectionHeading
          eyebrow={heroLanguage === "mr" ? "प्रक्रिया" : "The process"}
          title={heroLanguage === "mr" ? "कर्ज सहाय्य प्रक्रिया कशी कार्य करते" : "How the loan assistance process works"}
          intro={heroLanguage === "mr" ? "मंजुरी आणि कर्ज वितरण पूर्णपणे कर्जदात्यावर अवलंबून असते. या प्रक्रियेत पुढे काय घडते ते येथे पाहा." : "Approval and disbursement depend entirely on the lender. Here is what happens along the way."}
        />
        <LoanJourney language={heroLanguage} />
        </div>
      </Section>

      <Section tone="soft" className="pt-8 pb-8 sm:pb-10 md:pt-10 lg:pb-12">
        <div className="mx-auto max-w-lg rounded-[24px] bg-[#f3ecdb] p-4 md:hidden">
          <div className="space-y-2 px-1 pb-5 pt-1">
            {([
              { title: mobileCalculatorExamples.emi, value: formatINR(exampleEmi), caption: mobileCalculatorExamples.emiCaption, background: "#dfe6f7", rotate: "-rotate-[8deg]", bar: "w-2/3", align: "mr-auto" },
              { title: mobileCalculatorExamples.eligibility, value: `${formatINR(exampleEligibility)}`, caption: mobileCalculatorExamples.eligibilityCaption, background: "#dcefe6", rotate: "rotate-[7deg]", bar: "w-3/4", align: "ml-auto" },
              { title: mobileCalculatorExamples.prepayment, value: formatINR(examplePrepayment), caption: mobileCalculatorExamples.prepaymentCaption, background: "#f8e8c4", rotate: "-rotate-[4deg]", bar: "w-3/5", align: "mr-auto" },
            ] as const).map((card) => (
              <Link
                key={card.title}
                to="/financial-tools"
                className={`motion-safe:transition-transform motion-safe:duration-300 motion-safe:hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-4 ${card.align} block w-[90%] rounded-[20px] border-[3px] border-white px-4 py-3.5 text-primary shadow-[0_10px_20px_rgba(16,39,63,0.14)] ${card.rotate}`}
                style={{ backgroundColor: card.background }}
                aria-label={`${card.title}, ${mobileCalculatorExamples.example}: ${card.value}. Open all financial tools.`}
              >
                <span className="block text-[13px] font-semibold leading-snug">{card.title}</span>
                <span className="mt-1 block truncate font-display text-[clamp(1.45rem,7vw,2rem)] leading-tight font-semibold">{card.value}</span>
                <span className="mt-2 block h-2 overflow-hidden rounded-full bg-white/90" aria-hidden="true"><span className={`block h-full rounded-full bg-primary ${card.bar}`} /></span>
                <span className="mt-1.5 block text-[10px] font-medium leading-snug">{mobileCalculatorExamples.example} · {card.caption}</span>
              </Link>
            ))}
          </div>
          <h2 className="mt-1 font-display text-2xl font-semibold text-primary">{mobileCalculatorExamples.title}</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-primary/80">{mobileCalculatorExamples.intro}</p>
          <Button asChild variant="outline" size="lg" className="mt-4 h-12 w-full rounded-full border-primary text-primary">
            <Link to="/financial-tools">{mobileCalculatorExamples.viewAll} <ArrowRight aria-hidden /></Link>
          </Button>
        </div>
        <div className="hidden md:block">
        <div className="overflow-hidden rounded-[1.75rem] border border-gold/30 bg-[#fbf7ed] shadow-[0_18px_50px_rgba(16,39,63,0.08)]">
          <div className="grid items-center gap-5 p-5 sm:p-8 lg:grid-cols-[0.95fr_1.05fr] lg:gap-10 lg:p-10">
            <div aria-hidden className="relative mx-auto flex h-48 w-full max-w-sm items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#f3e6c7] via-[#f8f2e6] to-[#e5eaf2] sm:h-56">
              <div className="absolute -top-16 -right-12 size-44 rounded-full border border-gold/40" />
              <div className="absolute -bottom-20 -left-12 size-48 rounded-full border border-primary/15" />
              <div className="absolute left-[8%] top-[20%] w-[54%] rotate-[-9deg] rounded-xl border border-white/80 bg-white/90 p-3 shadow-xl sm:p-4">
                <div className="flex items-center gap-2 text-primary"><Calculator className="size-4 text-warning" /><span className="text-xs font-semibold">Monthly EMI</span></div>
                <div className="mt-3 h-2 rounded-full bg-primary/10"><span className="block h-full w-2/3 rounded-full bg-gold" /></div>
                <div className="mt-2 h-2 w-4/5 rounded-full bg-primary/10" />
              </div>
              <div className="absolute right-[7%] top-[25%] w-[49%] rotate-[8deg] rounded-xl border border-white/80 bg-primary p-3 text-primary-foreground shadow-xl sm:p-4">
                <div className="flex items-center gap-2 text-gold"><Gauge className="size-4" /><span className="text-xs font-semibold">Eligibility</span></div>
                <div className="mt-3 h-2 rounded-full bg-white/15"><span className="block h-full w-3/4 rounded-full bg-gold" /></div>
                <div className="mt-2 h-2 w-2/3 rounded-full bg-white/15" />
              </div>
              <div className="absolute bottom-[12%] left-[27%] flex size-12 rotate-[-5deg] items-center justify-center rounded-xl border border-gold/40 bg-[#fffaf0] text-primary shadow-lg sm:size-14">
                <TrendingDown className="size-6 text-warning" />
              </div>
            </div>
            <div className="py-1 lg:py-3">
              <p className="text-xs font-semibold tracking-[0.18em] text-warning uppercase">Financial calculators</p>
              <h2 className="mt-2 max-w-xl font-display text-3xl leading-tight font-semibold text-primary sm:text-4xl lg:text-5xl">Calculate the possibilities</h2>
              <p className="mt-3 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">Estimate payments, understand loan eligibility and explore how extra repayments may change your plan.</p>
              <Button asChild variant="outline" size="xl" className="mt-5 w-full sm:w-auto">
                <Link to="/financial-tools">Explore all calculators <ArrowRight aria-hidden /></Link>
              </Button>
            </div>
          </div>
        </div>
        <div className="mt-5 grid auto-rows-fr gap-3 sm:mt-6 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          {(
            [
              { to: "/emi-calculator", icon: Calculator, title: "EMI Calculator", text: "Estimate your monthly instalment and total loan repayment." },
              { to: "/loan-eligibility", icon: Gauge, title: "Loan Eligibility Calculator", text: "Get an indicative estimate of the loan amount your income may support." },
              { to: "/prepayment-calculator", icon: TrendingDown, title: "Prepayment Calculator", text: "See how extra repayments may reduce interest and loan tenure." },
            ] as const
          ).map((tool) => (
            <Link
              key={tool.to}
              to={tool.to}
              className="group flex min-h-44 flex-col rounded-2xl border border-gold/35 bg-card p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#bd9748] hover:shadow-lg hover:shadow-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#bd9748] focus-visible:ring-offset-4 sm:p-6"
            >
              <span className="grid size-11 place-items-center rounded-xl bg-primary text-gold">
                <tool.icon className="size-5" aria-hidden />
              </span>
              <h3 className="mt-3 font-sans text-lg font-semibold text-primary">{tool.title}</h3>
              <p className="mt-1 flex-1 text-sm leading-relaxed text-muted-foreground">{tool.text}</p>
              <span className="mt-3 inline-flex min-h-11 items-center gap-1 font-semibold text-primary group-hover:underline">
                Open Calculator <ArrowRight className="size-4" aria-hidden />
              </span>
            </Link>
          ))}
        </div>
        <div className="mt-4 flex justify-center">
          <Link to="/financial-tools" className="inline-flex min-h-11 items-center gap-2 rounded-lg px-4 font-semibold text-primary underline-offset-4 transition-colors hover:bg-primary/5 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold">Financial Tools <ArrowRight className="size-4" aria-hidden /></Link>
        </div>
        </div>
      </Section>

      <Section tone="soft" className="pt-8 sm:pt-10 lg:pt-12">
        <KnowledgeCentre posts={posts} language={heroLanguage} />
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

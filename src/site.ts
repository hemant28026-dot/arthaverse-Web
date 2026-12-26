export const BUSINESS_NAME = "Arthaverse Financial Services";
export const TAGLINE = "Let's Build Your Better Tomorrow";

export const LENDER_DISCLAIMER =
  "Arthaverse Financial Services is a Direct Selling Agent (DSA), not a bank or NBFC. We do not sanction or disburse loans. Eligibility, interest rates, terms, approval and disbursement are decided only by the respective bank or NBFC. An enquiry does not guarantee approval.";

export const LOAN_TYPES = [
  "Home Loan",
  "Personal Loan",
  "Business Loan",
  "Loan Against Property",
  "Education Loan",
  "Car Loan",
  "Working Capital Loan",
  "Balance Transfer",
] as const;

export const EMPLOYMENT_TYPES = ["Salaried", "Self-employed", "Business owner", "Professional", "Other"] as const;

export const ENQUIRY_STATUS: Record<string, string> = {
  new: "New",
  contacted: "Contacted",
  in_review: "In review",
  documents_pending: "Documents pending",
  converted: "Application started",
  not_eligible: "Not eligible",
  on_hold: "On hold",
  withdrawn: "Withdrawn",
  closed: "Closed",
};

export const APPLICATION_STEPS = [
  { key: "enquiry_received", label: "Enquiry Received", help: "We have your details." },
  { key: "initial_review", label: "Initial Review", help: "Our team is reviewing your basic requirements." },
  { key: "documents_pending", label: "Documents Pending", help: "We are waiting for documents from you." },
  { key: "documents_submitted", label: "Documents Submitted", help: "Your documents have reached us." },
  { key: "submitted_to_lender", label: "Submitted to Lender", help: "Your application is with the bank/NBFC." },
  { key: "under_lender_review", label: "Under Bank/NBFC Review", help: "The lender is assessing your application." },
  { key: "approved", label: "Approved", help: "The lender has approved the application." },
  { key: "disbursed", label: "Disbursed", help: "The lender has released the loan amount." },
] as const;

export const APPLICATION_STATUS: Record<string, string> = {
  ...Object.fromEntries(APPLICATION_STEPS.map((s) => [s.key, s.label])),
  rejected: "Rejected",
  on_hold: "On Hold",
  action_required: "Action Required",
  withdrawn: "Withdrawn",
};

export const DOCUMENT_STATUS: Record<string, string> = {
  requested: "Requested",
  submitted: "Submitted",
  received: "Received",
  incomplete: "Incomplete",
};

export const BLOG_CATEGORIES = [
  "Home Loans",
  "Personal Loans",
  "Business Loans",
  "Education Loans",
  "Car Loans",
  "Loan Against Property",
  "Working Capital",
  "Balance Transfers",
  "Credit Score and CIBIL",
  "Banking Updates",
  "RBI Updates",
  "Government Schemes",
  "Personal Finance",
  "Financial Literacy",
  "Loan Application Tips",
] as const;

export const SCHEME_CATEGORIES = [
  "Business financing",
  "MSME support",
  "Education",
  "Housing",
  "Entrepreneurship",
  "Agriculture",
  "Other",
] as const;

export function seo(title: string, description: string) {
  const full = `${title} | Arthaverse Financial Services`;
  return [
    { title: full },
    { name: "description", content: description },
    { property: "og:title", content: full },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ];
}

export const formatDate = (iso: string | null | undefined): string =>
  iso ? new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(new Date(iso)) : "—";

export function whatsappLink(number: string | null | undefined, message: string): string | null {
  if (!number) return null;
  let digits = number.replace(/\D/g, "");
  if (digits.length === 10) digits = `91${digits}`;
  if (digits.length < 11) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export const DEFAULT_WHATSAPP_MESSAGE =
  "Hello Arthaverse Financial Services, I would like to know more about your loan assistance services.";

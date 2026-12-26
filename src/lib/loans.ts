export interface LoanFaq {
  q: string;
  a: string;
}

export interface LoanInfo {
  slug: string;
  name: string;
  short: string;
  useCase: string;
  overview: string[];
  whoCanApply: string[];
  uses: string[];
  eligibility: string[];
  documents: string[];
  considerations: string[];
  approvalFactors: string[];
  repayment: string[];
  riskNote?: string;
  faqs: LoanFaq[];
}

const lenderDecides =
  "The exact requirement differs from one bank or NBFC to another and is confirmed by the lender during its own assessment.";

export const LOANS: LoanInfo[] = [
  {
    slug: "home-loan",
    name: "Home Loan",
    short: "Finance to buy, build or improve a home, repaid in monthly instalments over a long tenure.",
    useCase: "Buying or building your own home",
    overview: [
      "A home loan is money borrowed from a bank or housing finance company to buy a house or flat, build a home on your own plot or, where the lender offers it, renovate or extend an existing home. The property is usually kept as security until the loan is fully repaid.",
      "Because the amounts are large, home loans are normally repaid over many years. Arthaverse helps you understand the options, prepare your paperwork and take your application to a suitable lender.",
    ],
    whoCanApply: [
      "Salaried individuals with a regular income",
      "Self-employed professionals and business owners with documented income",
      "Joint applicants, such as spouses or close family members, where the lender allows it",
      "Applicants within the age limits set by the lender",
    ],
    uses: [
      "Purchase of a ready or under-construction house or flat",
      "Construction of a home on a plot you own",
      "Renovation, repair or extension, where offered by the lender",
      "Purchase of a residential plot together with construction, where offered",
    ],
    eligibility: [
      "Stable and documented source of income",
      "Repayment capacity after considering existing EMIs",
      "Credit history and credit score acceptable to the lender",
      "Clear legal title and approvals for the property",
      "Own contribution (down payment) as required by the lender",
    ],
    documents: [
      "Identity and address proof (such as PAN and Aadhaar)",
      "Income proof: salary slips and Form 16, or ITRs and financial statements",
      "Bank statements for the period the lender asks for",
      "Property papers: sale agreement, title documents, approved plan",
      "Passport-size photographs and a completed application form",
      "Details of existing loans, if any",
    ],
    considerations: [
      "A longer tenure lowers the EMI but increases the total interest paid",
      "Interest may be fixed or floating; floating rates can change over time",
      "Lenders may charge processing, legal and valuation fees",
      "Part of the property cost must usually be paid from your own funds",
    ],
    approvalFactors: [
      "Income stability and employment or business continuity",
      "Existing loan obligations",
      "Credit score and past repayment behaviour",
      "Property valuation and legal verification by the lender",
    ],
    repayment: [
      "Repaid through monthly EMIs covering principal and interest",
      "Prepayment or part-payment rules depend on the lender and loan type",
      "Use the EMI calculator to see how amount, rate and tenure affect the instalment",
    ],
    faqs: [
      { q: "How much home loan can I get?", a: "It depends on your income, existing EMIs, age, credit profile and the property's value as assessed by the lender. Our eligibility estimator gives a rough indication only." },
      { q: "Can I apply jointly?", a: "Many lenders allow a co-applicant such as a spouse or parent. Combined income may be considered, subject to the lender's policy." },
      { q: "Is a down payment required?", a: "Yes. Lenders finance only a part of the property cost. The share you pay yourself is set by the lender." },
      { q: "Does Arthaverse approve the home loan?", a: "No. We assist with the application. Approval and disbursement are decided by the bank or housing finance company." },
    ],
  },
  {
    slug: "personal-loan",
    name: "Personal Loan",
    short: "An unsecured loan for personal needs, usually without pledging any asset.",
    useCase: "Planned or urgent personal expenses",
    overview: [
      "A personal loan is generally an unsecured loan, which means you do not pledge property or other assets. Lenders rely mainly on your income, employment and credit history when deciding.",
      "Because there is no security, the lender's assessment of your repayment record matters a great deal. Arthaverse helps you understand what lenders usually look for before you apply.",
    ],
    whoCanApply: [
      "Salaried employees with a regular monthly income",
      "Self-employed individuals and professionals with documented income",
      "Applicants who meet the lender's minimum income and age criteria",
      "Applicants with an acceptable credit history",
    ],
    uses: ["Medical expenses", "Wedding or family functions", "Home repairs or furnishing", "Travel, education fees or consolidating other dues"],
    eligibility: [
      "Minimum monthly income as set by the lender",
      "Stable employment or business for the period the lender requires",
      "Credit score and repayment history acceptable to the lender",
      "Manageable level of existing EMIs",
      "Age within the lender's limits",
    ],
    documents: [
      "PAN and Aadhaar or other identity and address proof",
      "Recent salary slips, or ITRs for self-employed applicants",
      "Bank statements showing salary or business credits",
      "Employment proof or business proof",
      "Photograph and completed application form",
    ],
    considerations: [
      "Interest rates are usually higher than secured loans",
      "Tenures are shorter than home loans",
      "Processing fees and prepayment charges may apply",
      "Borrow only what you can comfortably repay",
    ],
    approvalFactors: ["Credit score and repayment track record", "Income level and stability", "Employer or business profile", "Total existing obligations"],
    repayment: [
      "Fixed monthly EMIs over the agreed tenure",
      "Missing EMIs can attract charges and affect your credit score",
      "Prepayment terms are set by the lender",
    ],
    faqs: [
      { q: "Do I need to give security?", a: "Personal loans are generally unsecured, so no asset is pledged. The lender decides based on your profile." },
      { q: "Can self-employed people apply?", a: "Yes, many lenders consider self-employed applicants with documented income such as ITRs and bank statements." },
      { q: "Will a low credit score stop my application?", a: "Each lender has its own policy. A weaker credit history may reduce the chance of approval or change the terms offered." },
      { q: "How is the loan amount decided?", a: "By the lender, based on income, existing EMIs, credit profile and internal policy." },
    ],
  },
  {
    slug: "business-loan",
    name: "Business Loan",
    short: "Funding for expansion, equipment and day-to-day needs of an established business.",
    useCase: "Growing or strengthening a business",
    overview: [
      "A business loan gives an enterprise funds for purposes such as expansion, buying equipment, opening a new unit or meeting operational needs. It may be secured or unsecured depending on the lender and the amount.",
      "Lenders study how long the business has been running, its turnover, profitability and banking record. Arthaverse helps you organise this information and approach a relevant lender.",
    ],
    whoCanApply: ["Proprietorships, partnerships and companies", "Self-employed professionals", "Traders, manufacturers and service providers", "Businesses meeting the lender's minimum vintage"],
    uses: ["Business expansion or a new branch", "Purchase of machinery or equipment", "Operational and working requirements", "Stock purchase or business upgrades"],
    eligibility: [
      "Business vintage (years in operation) as required by the lender",
      "Turnover and income supported by documents",
      "Satisfactory banking history",
      "Credit record of the business and its owners",
      "Valid business registration",
    ],
    documents: [
      "KYC of the business and its owners or directors",
      "Business registration documents (such as GST registration, Udyam, shop licence)",
      "ITRs and financial statements for the years the lender asks for",
      "Bank statements of the business",
      "GST returns, where applicable",
      "Details of existing business loans",
    ],
    considerations: [
      "Secured loans may need collateral; unsecured loans may cost more",
      "Borrowing should match the cash flow the business can generate",
      "Fees and charges vary by lender",
      "Plan repayment around seasonal ups and downs in income",
    ],
    approvalFactors: ["Business stability and track record", "Turnover and profitability", "Banking conduct and existing debt", "Credit history of owners"],
    repayment: ["EMI-based repayment for term loans", "Tenure depends on the loan type and lender", "A realistic repayment plan protects your credit standing"],
    faqs: [
      { q: "Can a new business apply?", a: "Many lenders ask for a minimum period in business. Options for newer businesses depend on the lender and any applicable schemes." },
      { q: "Is collateral compulsory?", a: "Not always. Some lenders offer unsecured business loans, subject to their assessment." },
      { q: "Which financial documents matter most?", a: "ITRs, financial statements, bank statements and GST returns are commonly reviewed." },
      { q: "Who decides the loan amount?", a: "The lender, after assessing the business's finances and repayment capacity." },
    ],
  },
  {
    slug: "loan-against-property",
    name: "Loan Against Property",
    short: "A secured loan raised by mortgaging residential or commercial property you own.",
    useCase: "Larger funding needs backed by property",
    overview: [
      "Loan Against Property (LAP) lets you borrow by mortgaging a residential or commercial property that you own. You continue to own and use the property while repaying the loan.",
      "Because the loan is secured, lenders examine both your repayment capacity and the property itself, including its value and legal papers.",
    ],
    whoCanApply: ["Salaried individuals who own property", "Self-employed individuals and business owners", "Co-owners applying jointly", "Applicants whose property has a clear title"],
    uses: ["Business expansion", "Education or medical expenses", "Consolidating higher-cost debts", "Other large personal or business needs permitted by the lender"],
    eligibility: [
      "Ownership of the property with clear, marketable title",
      "Property valuation acceptable to the lender",
      "Income and repayment capacity",
      "Credit history acceptable to the lender",
      "All co-owners joining the application, where required",
    ],
    documents: [
      "KYC documents of all applicants",
      "Property title deeds and chain of ownership documents",
      "Approved plan and tax receipts for the property",
      "Income proof: salary slips or ITRs and financials",
      "Bank statements",
      "Details of any existing loan on the property",
    ],
    considerations: [
      "The loan amount is a portion of the property value as assessed by the lender",
      "Legal and valuation charges may apply",
      "Tenures can be long, which increases total interest",
      "Compare the full cost, not only the interest rate",
    ],
    approvalFactors: ["Property valuation and legal verification", "Income and repayment capacity", "Credit record", "Type and location of the property"],
    repayment: ["Monthly EMIs across the agreed tenure", "Prepayment terms depend on the lender", "Keep a repayment buffer for emergencies"],
    riskNote:
      "Important: your property is the security for this loan. If the loan is not repaid as agreed, the lender has legal rights to recover its dues, which can include taking possession of and selling the property. Borrow only what you are confident of repaying.",
    faqs: [
      { q: "Can I keep using my property?", a: "Yes. You continue to occupy or use the property while the loan is running, subject to the loan agreement." },
      { q: "Can commercial property be mortgaged?", a: "Many lenders accept residential and commercial property. Acceptance depends on the lender's policy." },
      { q: "What if I cannot repay?", a: "The lender can take legal recovery action against the mortgaged property. Speak to the lender early if you face difficulty." },
      { q: "How is the loan amount fixed?", a: "The lender decides it from the property's assessed value and your repayment capacity." },
    ],
  },
  {
    slug: "education-loan",
    name: "Education Loan",
    short: "Funding for higher studies in India or abroad, usually with a co-applicant.",
    useCase: "Higher education in India or overseas",
    overview: [
      "An education loan helps pay for higher studies, covering items such as tuition fees and, depending on the lender, living and related expenses. It can be for courses in India or abroad.",
      "A parent or guardian usually joins as co-applicant. Many lenders allow repayment to start after the course, a period known as the moratorium.",
    ],
    whoCanApply: ["Students with confirmed admission to an eligible course", "A parent, guardian or spouse as co-applicant", "Indian nationals meeting the lender's criteria", "Students within the lender's age norms"],
    uses: ["Tuition and examination fees", "Hostel or living costs, where covered", "Books, equipment and travel, where covered", "Other course-related expenses accepted by the lender"],
    eligibility: [
      "Admission to a course and institution accepted by the lender",
      "Academic record of the student",
      "Income and credit profile of the co-applicant",
      "Security for higher loan amounts, where the lender requires it",
      "Lender-specific criteria for overseas study",
    ],
    documents: [
      "Admission letter and fee structure",
      "Academic certificates and mark sheets",
      "KYC of student and co-applicant",
      "Income proof of the co-applicant",
      "Bank statements",
      "Passport and visa papers for study abroad, where applicable",
    ],
    considerations: [
      "Interest usually accrues during the study period",
      "Collateral may be needed above certain amounts",
      "Check which expenses the lender actually covers",
      "Understand when repayment starts and how interest is charged",
    ],
    approvalFactors: ["Course and institution", "Co-applicant's income and credit history", "Loan amount and security offered", "Student's academic background"],
    repayment: [
      "Moratorium: many lenders allow repayment to begin after the course plus a short period",
      "EMIs begin after the moratorium ends",
      "Paying interest during the course, where allowed, can reduce the later burden",
    ],
    faqs: [
      { q: "What is a moratorium?", a: "It is a period during which you are not required to pay full EMIs, typically the course duration plus some months. Terms vary by lender." },
      { q: "Is a co-applicant needed?", a: "Generally yes. A parent or guardian usually applies jointly with the student." },
      { q: "Are loans available for study abroad?", a: "Many lenders finance overseas education, subject to their own course, country and security requirements." },
      { q: "Does the loan cover living costs?", a: "Some lenders include them. The covered expenses are defined by the lender." },
    ],
  },
  {
    slug: "car-loan",
    name: "Car Loan",
    short: "Finance to buy a new car, or a used car where lenders offer it.",
    useCase: "Buying a new or pre-owned vehicle",
    overview: [
      "A car loan finances the purchase of a vehicle. The vehicle is hypothecated to the lender until the loan is repaid. Some lenders also finance used cars.",
      "You normally pay part of the price yourself as a down payment, and the lender finances the rest based on its assessment.",
    ],
    whoCanApply: ["Salaried individuals", "Self-employed individuals and professionals", "Business entities buying vehicles", "Applicants meeting the lender's income and age norms"],
    uses: ["Purchase of a new car", "Purchase of a used car, where offered", "Vehicle for personal or business use", "Upgrading an existing vehicle"],
    eligibility: [
      "Regular income and repayment capacity",
      "Credit history acceptable to the lender",
      "Down payment as required",
      "For used cars: vehicle age and valuation within the lender's limits",
      "Stable employment or business",
    ],
    documents: [
      "KYC documents",
      "Income proof: salary slips or ITRs",
      "Bank statements",
      "Proforma invoice or quotation from the dealer",
      "For used cars: registration certificate and insurance",
      "Photograph and application form",
    ],
    considerations: [
      "A higher down payment reduces the loan and total interest",
      "Insurance and registration costs may not be fully financed",
      "Used-car loans can carry different terms",
      "Check foreclosure and other charges",
    ],
    approvalFactors: ["Income and existing EMIs", "Credit score", "Vehicle model and value", "Down payment offered"],
    repayment: ["Fixed EMIs over the chosen tenure", "The lender's charge on the vehicle is removed after full repayment", "Shorter tenures cost less interest overall"],
    faqs: [
      { q: "Can I get a loan for a used car?", a: "Some lenders finance used cars, subject to the vehicle's age and valuation." },
      { q: "How much down payment is needed?", a: "It depends on the lender and vehicle. The lender decides what share of the price it will finance." },
      { q: "Who owns the car during the loan?", a: "You are the registered owner, with the lender's hypothecation noted until the loan is closed." },
      { q: "Can I close the loan early?", a: "Usually yes, but foreclosure terms and charges depend on the lender." },
    ],
  },
  {
    slug: "working-capital",
    name: "Working Capital Loan",
    short: "Short-term funding that keeps daily business operations running smoothly.",
    useCase: "Managing business cash flow",
    overview: [
      "Working capital is the money a business needs for its day-to-day operations: buying stock, paying suppliers, salaries and other running costs while waiting for customers to pay.",
      "A working capital facility bridges these short-term gaps. It can take forms such as a short-term loan, cash credit or overdraft, depending on the lender.",
    ],
    whoCanApply: ["Traders, manufacturers and service businesses", "MSMEs with regular business activity", "Businesses with seasonal demand", "Enterprises meeting the lender's vintage and turnover norms"],
    uses: ["Purchasing inventory and raw materials", "Paying salaries, rent and utilities", "Covering the gap between sales and collections", "Meeting seasonal or bulk orders"],
    eligibility: [
      "Business vintage as required by the lender",
      "Turnover supported by returns and bank statements",
      "Healthy banking history",
      "Credit record of the business and owners",
      "Security or stock and receivables details, where required",
    ],
    documents: [
      "KYC of business and owners",
      "Business registration and GST documents",
      "Bank statements of the business",
      "ITRs and financial statements",
      "GST returns",
      "Stock and receivables statements, where asked",
    ],
    considerations: [
      "Meant for short-term needs, not long-term investments",
      "Interest may be charged only on the amount used in limit-based facilities",
      "Limits are reviewed periodically by the lender",
      "Over-borrowing can strain cash flow",
    ],
    approvalFactors: ["Turnover and cash-flow pattern", "Banking conduct", "Existing borrowings", "Nature and stability of the business"],
    repayment: ["Depends on the facility: EMIs for loans, revolving use for limits", "Regular servicing of interest is essential", "Renewal is at the lender's discretion"],
    faqs: [
      { q: "How is this different from a business loan?", a: "Working capital finance is for short-term running needs, while a term business loan usually funds longer-term purposes such as equipment or expansion." },
      { q: "Is collateral needed?", a: "It depends on the lender, the amount and the type of facility." },
      { q: "What is a cash credit or overdraft limit?", a: "It is a limit up to which a business can draw funds as needed. Terms are set by the lender." },
      { q: "What do lenders check?", a: "Mainly turnover, banking history, existing debt and the health of the business." },
    ],
  },
  {
    slug: "balance-transfer",
    name: "Balance Transfer",
    short: "Moving an existing loan to another lender when the overall cost works out better.",
    useCase: "Reviewing the cost of an existing loan",
    overview: [
      "A balance transfer means shifting the outstanding amount of an existing loan from your present lender to a new lender. The new lender pays off the old loan and you repay the new lender instead.",
      "It can make sense when the new terms reduce your overall cost, but only after counting every charge involved in the move.",
    ],
    whoCanApply: ["Borrowers with an existing home, personal, business or property loan", "Borrowers with a regular repayment record", "Applicants meeting the new lender's criteria", "Borrowers with enough remaining tenure for the move to be worthwhile"],
    uses: ["Seeking a lower overall cost of borrowing", "Adjusting the repayment tenure", "Combining with a top-up, where offered", "Moving to a lender with more suitable terms"],
    eligibility: [
      "Good repayment record on the existing loan",
      "Income and credit profile acceptable to the new lender",
      "Minimum number of EMIs already paid, as the lender requires",
      "Acceptable property or security papers for secured loans",
      "Outstanding amount within the new lender's limits",
    ],
    documents: [
      "KYC documents",
      "Loan statement and sanction letter of the existing loan",
      "Foreclosure letter or outstanding balance certificate",
      "Income proof and bank statements",
      "Property documents list for secured loans",
      "Repayment track record",
    ],
    considerations: [
      "Compare interest rates on a like-for-like basis",
      "Count the remaining principal and remaining tenure",
      "Add the new lender's processing charges",
      "Add foreclosure or transfer costs of the present lender, then compare the total cost",
    ],
    approvalFactors: ["Repayment history on the current loan", "Credit score", "Current income and obligations", "Security and documentation"],
    repayment: ["A fresh EMI schedule starts with the new lender", "Extending tenure lowers EMI but may raise total interest", "Our EMI calculator helps you compare both scenarios"],
    faqs: [
      { q: "Is a balance transfer always beneficial?", a: "No. Savings depend on the rate difference, remaining tenure and all charges. Compare the total cost before deciding." },
      { q: "What charges should I check?", a: "Processing fees of the new lender, foreclosure or transfer charges of the present lender, and legal or valuation costs if any." },
      { q: "Can I get extra funds with the transfer?", a: "Some lenders offer a top-up along with a transfer, subject to eligibility." },
      { q: "Who approves the transfer?", a: "The new lender, after its own assessment." },
    ],
  },
];

export const LOAN_NOTE = lenderDecides;
export const getLoan = (slug: string): LoanInfo | undefined => LOANS.find((l) => l.slug === slug);

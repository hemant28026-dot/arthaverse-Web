import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/site/blocks";
import { SiteLayout } from "@/components/site/SiteLayout";
import { seo } from "@/lib/site";

export const Route = createFileRoute("/terms-and-conditions")({
  head: () => ({ meta: seo("Terms and Conditions", "Terms for using the Arthaverse Financial Services website, calculators, enquiry forms and customer account.") }),
  component: () => (
    <SiteLayout>
      <LegalPage title="Terms and Conditions" updated="26 December 2026">
        <h2>About this service</h2>
        <p>Arthaverse Financial Services is a Direct Selling Agent (DSA). We provide loan-related information and assistance and connect customers with banks and NBFCs. We are not a bank or NBFC and we do not sanction or disburse loans.</p>
        <h2>No guarantee of approval</h2>
        <p>Submitting an enquiry or application through Arthaverse does not guarantee a loan. Eligibility, interest rates, terms, verification, approval and disbursement are decided solely by the respective lender.</p>
        <h2>Information on this website</h2>
        <p>Content on this site is general information, not financial, legal or tax advice. Calculators give estimates based on the values you enter and may differ from a lender's figures.</p>
        <h2>Your responsibilities</h2>
        <ul>
          <li>Provide accurate and complete information in enquiries and applications.</li>
          <li>Keep your account password confidential.</li>
          <li>Do not share OTPs, PINs or banking passwords with anyone claiming to represent Arthaverse.</li>
        </ul>
        <h2>Fees and charges</h2>
        <p>[To be confirmed] Any charges for Arthaverse's assistance will be stated here once confirmed. Lender fees and charges are set by the lender.</p>
        <h2>Customer accounts</h2>
        <p>Your dashboard shows information recorded by our team to help you follow your application. Statuses describe the assistance process; the lender's decision is final.</p>
        <h2>Governing law</h2>
        <p>[To be confirmed] Governing law and jurisdiction will be stated here after professional review.</p>
      </LegalPage>
    </SiteLayout>
  ),
});

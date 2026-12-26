import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/site/blocks";
import { SiteLayout } from "@/components/site/SiteLayout";
import { seo } from "@/lib/site";

export const Route = createFileRoute("/disclaimer")({
  head: () => ({ meta: seo("Disclaimer", "Important information about Arthaverse Financial Services' role as a Direct Selling Agent and the limits of the information on this website.") }),
  component: () => (
    <SiteLayout>
      <LegalPage title="Disclaimer" updated="26 December 2026">
        <ul>
          <li>Arthaverse Financial Services is not a bank.</li>
          <li>Arthaverse Financial Services is not an NBFC.</li>
          <li>Arthaverse does not independently issue or sanction loans.</li>
          <li>Arthaverse provides loan-related assistance and connects customers with relevant lending institutions.</li>
          <li>Final eligibility, interest rates, loan terms, verification, approval and disbursement are determined by the respective lender.</li>
          <li>An enquiry or application through Arthaverse does not guarantee loan approval.</li>
        </ul>
        <h2>Calculators and estimates</h2>
        <p>The EMI calculator and eligibility estimator provide indicative figures only. They are not offers, sanctions or commitments from any lender.</p>
        <h2>Credit scores</h2>
        <p>Arthaverse does not generate credit scores or credit reports. Official scores are available only from licensed credit bureaus and their authorised services.</p>
        <h2>Articles, news and schemes</h2>
        <p>Educational content is for general awareness. Government schemes and announcements can change; always confirm details on the official source linked with each item.</p>
        <h2>External links</h2>
        <p>Links to other websites are provided for convenience. Arthaverse is not responsible for their content.</p>
      </LegalPage>
    </SiteLayout>
  ),
});

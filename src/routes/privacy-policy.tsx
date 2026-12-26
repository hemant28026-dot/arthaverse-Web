import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/site/blocks";
import { SiteLayout } from "@/components/site/SiteLayout";
import { seo } from "@/lib/site";

export const Route = createFileRoute("/privacy-policy")({
  head: () => ({ meta: seo("Privacy Policy", "How Arthaverse Financial Services collects, uses and protects the information you share in enquiries and your customer account.") }),
  component: () => (
    <SiteLayout>
      <LegalPage title="Privacy Policy" updated="26 December 2026">
        <p>This policy explains what information Arthaverse Financial Services (“Arthaverse”, “we”) collects through this website, why we collect it and how it is handled.</p>
        <h2>Information you give us</h2>
        <ul>
          <li><strong>Enquiries:</strong> your name, mobile number, city, loan type, required amount, employment type and, if you choose, your email, monthly income and message. We also record that you gave consent and when.</li>
          <li><strong>Customer account:</strong> your name, mobile number, email address and a password. Your password is stored in protected (hashed) form and cannot be read by our team.</li>
          <li><strong>Application records:</strong> details our team adds while assisting you, such as application status, updates and document requests.</li>
        </ul>
        <h2>Why we use it</h2>
        <ul>
          <li>To contact you about your enquiry and assist with your loan application.</li>
          <li>To share relevant details with a bank or NBFC when you ask us to take an application forward.</li>
          <li>To show you your own enquiries and applications in your dashboard.</li>
        </ul>
        <h2>What we never ask for</h2>
        <p>We never ask for OTPs, internet-banking or credit-bureau passwords, UPI PINs, card PINs or card security codes. Please do not share them through this website, WhatsApp or phone.</p>
        <h2>Who can see your information</h2>
        <p>Only authorised Arthaverse team members can see enquiries and customer records. Other customers and website visitors cannot. Internal team notes are not shown to customers.</p>
        <h2>Sign-in</h2>
        <p>If you create an account, your browser stores a sign-in session so that you stay signed in. If you choose “Continue with Google”, Google confirms your identity to us and shares your name and email address; Google's own privacy policy applies to that step.</p>
        <h2>Website statistics</h2>
        <p>This site uses Lovable's built-in visitor analytics. It uses no cookies, stores nothing on your device, does not keep IP addresses and does not identify visitors. Lovable collects this data for us. <a className="font-semibold text-primary underline" href="https://lovable.dev/privacy" target="_blank" rel="noopener noreferrer">Lovable's privacy policy</a> explains how it handles it.</p>
        <p>It records the pages visited, where visitors came from, their country, browser, operating system and device type, how long they stay, how fast pages load, errors, and which buttons and links are clicked. Detailed data is kept for 90 days and daily summaries for a year.</p>
        <p>We record clicks and other actions for every visitor, unless your browser sends a Global Privacy Control signal. We count basic visit statistics for every visitor: pages visited, time on page, page speed and errors. This uses no cookies and doesn't identify you.</p>
        <h2>Cookies and other services</h2>
        <ul>
          <li>Our hosting provider sets one strictly necessary cookie. It makes sure every page you load comes from the same version of the site. It holds no information about you and expires within 7 days.</li>
          <li>Fonts on this site are loaded from Google Fonts, so your browser contacts Google's servers to download them.</li>
          <li>WhatsApp and phone links open those apps only when you tap them. WhatsApp's own terms then apply.</li>
        </ul>
        <h2>How long we keep information</h2>
        <p>[To be confirmed] Retention periods for enquiries and customer records will be stated here once confirmed by Arthaverse.</p>
        <h2>Your choices</h2>
        <p>You may ask us to correct or delete your information, or withdraw your consent to be contacted. [To be confirmed] Contact details for privacy requests will be added here.</p>
      </LegalPage>
    </SiteLayout>
  ),
});

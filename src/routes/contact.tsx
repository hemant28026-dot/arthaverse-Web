import { createFileRoute } from "@tanstack/react-router";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { DisclaimerNote, PageHero, Section } from "@/components/site/blocks";
import { EnquiryForm } from "@/components/site/EnquiryForm";
import { useSiteSettings } from "@/components/site/settings";
import { SiteLayout } from "@/components/site/SiteLayout";
import { BUSINESS_NAME, DEFAULT_WHATSAPP_MESSAGE, seo, whatsappLink } from "@/lib/site";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: seo("Contact Us", "Contact Arthaverse Financial Services or submit a loan enquiry. Our team reviews every enquiry and gets in touch."),
  }),
  component: Contact,
});

function Contact() {
  const s = useSiteSettings();
  const wa = whatsappLink(s.whatsapp, DEFAULT_WHATSAPP_MESSAGE);
  const link = "font-semibold text-primary hover:underline";
  return (
    <SiteLayout>
      <PageHero eyebrow="Contact us" title="Tell us what you need" intro="Fill in the short form and our team will review it and contact you. Verified direct contact details are shown here when available." />
      <Section>
        <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr]">
          <div className="space-y-6">
            <div className="rounded-2xl border border-border bg-card p-6">
              <h2 className="text-2xl font-semibold text-primary">{BUSINESS_NAME}</h2>
              {s.representative && <p className="mt-1 text-muted-foreground">Representative: {s.representative}</p>}
              <ul className="mt-5 space-y-4">
                {s.phone && <li className="flex gap-3"><Phone className="mt-1 size-5 shrink-0 text-warning" aria-hidden /><div><p className="text-sm text-muted-foreground">Phone</p><a className={link} href={`tel:${s.phone.replace(/\s/g, "")}`}>{s.phone}</a></div></li>}
                {wa && <li className="flex gap-3"><MessageCircle className="mt-1 size-5 shrink-0 text-warning" aria-hidden /><div><p className="text-sm text-muted-foreground">WhatsApp</p><a className={link} href={wa} target="_blank" rel="noopener noreferrer">Message us on WhatsApp</a></div></li>}
                {s.email && <li className="flex gap-3"><Mail className="mt-1 size-5 shrink-0 text-warning" aria-hidden /><div><p className="text-sm text-muted-foreground">Email</p><a className={link} href={`mailto:${s.email}`}>{s.email}</a></div></li>}
                {s.address && <li className="flex gap-3"><MapPin className="mt-1 size-5 shrink-0 text-warning" aria-hidden /><div><p className="text-sm text-muted-foreground">Office address</p><p>{s.address}</p>{s.map_url && <a className={link + " block"} href={s.map_url} target="_blank" rel="noopener noreferrer">Open in maps</a>}</div></li>}
                {s.working_hours && <li className="flex gap-3"><Clock className="mt-1 size-5 shrink-0 text-warning" aria-hidden /><div><p className="text-sm text-muted-foreground">Working hours</p><p>{s.working_hours}</p></div></li>}
                {!s.phone && !wa && !s.email && !s.address && !s.working_hours && <li className="text-sm text-muted-foreground">Please use the enquiry form and our team will contact you.</li>}
              </ul>
            </div>
            <DisclaimerNote />
          </div>
          <EnquiryForm sourcePage="contact" />
        </div>
      </Section>
    </SiteLayout>
  );
}

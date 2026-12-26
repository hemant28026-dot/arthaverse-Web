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
  const pending = <span className="text-muted-foreground">To be confirmed</span>;
  const link = "font-semibold text-primary hover:underline";
  return (
    <SiteLayout>
      <PageHero eyebrow="Contact us" title="Tell us what you need" intro="Fill in the short form and our team will review it and contact you. You can also reach us directly using the details below." />
      <Section>
        <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr]">
          <div className="space-y-6">
            <div className="rounded-2xl border border-border bg-card p-6">
              <h2 className="text-2xl font-semibold text-primary">{BUSINESS_NAME}</h2>
              {s.representative && <p className="mt-1 text-muted-foreground">Representative: {s.representative}</p>}
              <ul className="mt-5 space-y-4">
                <li className="flex gap-3"><Phone className="mt-1 size-5 shrink-0 text-warning" aria-hidden /><div><p className="text-sm text-muted-foreground">Phone</p>{s.phone ? <a className={link} href={`tel:${s.phone.replace(/\s/g, "")}`}>{s.phone}</a> : pending}</div></li>
                <li className="flex gap-3"><MessageCircle className="mt-1 size-5 shrink-0 text-warning" aria-hidden /><div><p className="text-sm text-muted-foreground">WhatsApp</p>{wa ? <a className={link} href={wa} target="_blank" rel="noopener noreferrer">Message us on WhatsApp</a> : pending}</div></li>
                <li className="flex gap-3"><Mail className="mt-1 size-5 shrink-0 text-warning" aria-hidden /><div><p className="text-sm text-muted-foreground">Email</p>{s.email ? <a className={link} href={`mailto:${s.email}`}>{s.email}</a> : pending}</div></li>
                <li className="flex gap-3"><MapPin className="mt-1 size-5 shrink-0 text-warning" aria-hidden /><div><p className="text-sm text-muted-foreground">Office address</p>{s.address ? <p>{s.address}</p> : pending}{s.map_url && <a className={link + " block"} href={s.map_url} target="_blank" rel="noopener noreferrer">Open in maps</a>}</div></li>
                <li className="flex gap-3"><Clock className="mt-1 size-5 shrink-0 text-warning" aria-hidden /><div><p className="text-sm text-muted-foreground">Working hours</p>{s.working_hours ? <p>{s.working_hours}</p> : pending}</div></li>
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

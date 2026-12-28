import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { loanEnquirySchema } from "./enquiry-schema";
import { normaliseIndianMobile } from "./finance";

export type EnquiryResult = { ok: true; reference: string } | { ok: false; message: string };

export const submitEnquiry = createServerFn({ method: "POST" })
  .inputValidator((d) => loanEnquirySchema.parse(d))
  .handler(async ({ data }): Promise<EnquiryResult> => {
    const failed: EnquiryResult = {
      ok: false,
      message: "We could not save your enquiry. Please try again in a moment.",
    };
    const mobile = normaliseIndianMobile(data.mobile);
    if (!mobile) return { ok: false, message: "Enter a valid 10-digit Indian mobile number." };
    if (data.website.trim()) return failed;

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    // Ownership comes only from a verified sign-in token, never from the form.
    let userId: string | null = null;
    const auth = getRequestHeader("authorization");
    if (auth?.startsWith("Bearer ")) {
      const token = auth.slice(7);
      if (token.split(".").length === 3) {
        const { data: u } = await supabaseAdmin.auth.getUser(token);
        userId = u.user?.id ?? null;
      }
    }

    // A repeat of the same enquiry within two minutes (double click, retry) reuses the stored one.
    const since = new Date(Date.now() - 2 * 60 * 1000).toISOString();
    let dup = supabaseAdmin
      .from("customer_enquiries")
      .select("reference, user_id")
      .eq("mobile", mobile)
      .eq("enquiry_kind", data.kind)
      .gte("created_at", since)
      .limit(1);
    dup = data.loanType ? dup.eq("loan_type", data.loanType) : dup.is("loan_type", null);
    const { data: existing, error: dupError } = await dup;
    if (dupError) {
      console.error("enquiry duplicate check failed", dupError.message);
      return failed;
    }
    const first = existing[0];
    if (first && userId && first.user_id === userId) return { ok: true, reference: first.reference };

    const { data: row, error } = await supabaseAdmin
      .from("customer_enquiries")
      .insert({
        user_id: userId,
        enquiry_kind: data.kind,
        full_name: data.fullName,
        mobile,
        email: data.email || null,
        city: data.city,
        loan_type: data.loanType || null,
        loan_amount: data.loanAmount ?? null,
        employment_type: data.employmentType || null,
        monthly_income: data.monthlyIncome ?? null,
        message: data.message || null,
        consent: true,
        consent_at: new Date().toISOString(),
        source_page: data.sourcePage || null,
      })
      .select("id, reference")
      .single();
    if (error || !row) {
      console.error("enquiry insert failed", error?.message);
      return failed;
    }

    if (!data.website) {
      const { notifyOwner } = await import("@lovable.dev/email-js");
      const lines = [
        `Reference: ${row.reference}`,
        `Name: ${data.fullName}`,
        `Mobile: ${mobile}`,
        `Email: ${data.email || "not given"}`,
        `City: ${data.city}`,
        `Type: ${data.kind === "credit_score" ? "Credit score assistance" : data.loanType || "General enquiry"}`,
        `Amount needed: ${data.loanAmount ?? "not given"}`,
        `Employment: ${data.employmentType || "not given"}`,
        "",
        data.message || "(no message)",
      ];
      const result = await notifyOwner(
        {
          subject: "New Arthaverse enquiry",
          text: lines.join("\n"),
          ...(data.email ? { replyTo: data.email } : {}),
        },
        { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: `enquiry-${row.id}` },
      );
      console.log("owner notification", JSON.stringify(result));
    }
    return { ok: true, reference: row.reference };
  });

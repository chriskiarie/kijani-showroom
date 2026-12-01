// Web3Forms access keys are public by design: they can only send to the inbox
// the key was issued for. Set NEXT_PUBLIC_WEB3FORMS_KEY in .env.local / Pages.
export const FORM_KEY = process.env.NEXT_PUBLIC_WEB3FORMS_KEY ?? "";
const FORM_URL = "https://api.web3forms.com/submit";

export type SendResult = "sent" | "failed" | "unavailable";

export async function sendEnquiry(input: {
  subject: string;
  /** Sender label in the inbox, e.g. "Kijani House website". */
  fromName?: string;
  name: string;
  email: string;
  phone?: string;
  fields: Record<string, string>;
}): Promise<SendResult> {
  if (!FORM_KEY) return "unavailable";
  try {
    const response = await fetch(FORM_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        access_key: FORM_KEY,
        subject: input.subject,
        from_name: input.fromName ?? input.subject,
        ...Object.fromEntries(Object.entries(input.fields).filter(([, value]) => value.trim() !== "")),
        name: input.name,
        email: input.email || undefined,
        phone: input.phone || undefined,
        botcheck: "",
      }),
    });
    const result = (await response.json()) as { success?: boolean };
    return response.ok && result.success ? "sent" : "failed";
  } catch {
    return "failed";
  }
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

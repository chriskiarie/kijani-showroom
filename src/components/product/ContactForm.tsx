"use client";

import { useId, useState, type FormEvent } from "react";
import { track } from "@/lib/analytics";
import { EMAIL_RE, sendEnquiry } from "@/lib/enquiry";
import { whatsappNumber } from "@/lib/whatsapp";

const formReady = Boolean(process.env.NEXT_PUBLIC_WEB3FORMS_KEY);

type Status = "idle" | "sending" | "sent" | "failed" | "unavailable";

export function ContactForm({ email, whatsapp }: { email: string; whatsapp: string }) {
  const uid = useId();
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = event.currentTarget;
    const data = new FormData(form);
    const get = (key: string) => String(data.get(key) ?? "").trim();
    if (get("name").length < 2) return setError("Please add your name.");
    if (!EMAIL_RE.test(get("email"))) return setError("Please check your email address.");
    if (get("message").length < 5) return setError("Tell us a little about your shop.");

    setStatus("sending");
    const details = {
      business: get("business"),
      kit: get("kit"),
      products: get("products"),
      message: get("message"),
    };
    const result = await sendEnquiry({
      subject: "RX Engine — preview request",
      fromName: "RX Engine website",
      name: get("name"),
      email: get("email"),
      phone: get("phone"),
      fields: details,
    });

    if (result === "unavailable" && (whatsapp || email)) {
      // No form service on this deploy: hand the message to WhatsApp or the mail app instead.
      const lines = ["Hello, I'd like a preview of my shop in RX Engine.", `Name: ${get("name")}`];
      if (details.business) lines.push(`Shop: ${details.business}`);
      if (details.kit) lines.push(`Sells: ${details.kit}`);
      if (details.products) lines.push(`Products: ${details.products}`);
      lines.push(`Email: ${get("email")}`);
      if (get("phone")) lines.push(`Phone: ${get("phone")}`);
      lines.push("", details.message);
      const text = lines.join("\n");
      const href = whatsapp
        ? `https://wa.me/${whatsappNumber(whatsapp)}?text=${encodeURIComponent(text)}`
        : `mailto:${email}?subject=${encodeURIComponent("RX Engine preview request")}&body=${encodeURIComponent(text)}`;
      track("preview_request", { via: whatsapp ? "whatsapp" : "email" });
      window.open(href, "_blank", "noopener");
      setStatus("idle");
      return;
    }

    if (result === "sent") {
      track("preview_request", { via: "form" });
      form.reset();
    }
    setStatus(result);
  }

  if (status === "sent") {
    return (
      <div className="rx-form rx-form--done" role="status">
        <h3>Got it.</h3>
        <p>We will reply with next steps and the product spreadsheet template.</p>
      </div>
    );
  }

  const field = (name: string) => `${uid}-${name}`;
  return (
    <form className="rx-form" onSubmit={submit} noValidate>
      <div className="rx-form__row">
        <label htmlFor={field("name")}>
          Your name
          <input id={field("name")} name="name" autoComplete="name" required />
        </label>
        <label htmlFor={field("business")}>
          Shop or brand
          <input id={field("business")} name="business" autoComplete="organization" />
        </label>
      </div>
      <div className="rx-form__row">
        <label htmlFor={field("email")}>
          Email
          <input id={field("email")} name="email" type="email" autoComplete="email" required />
        </label>
        <label htmlFor={field("phone")}>
          Phone or WhatsApp (optional)
          <input id={field("phone")} name="phone" type="tel" autoComplete="tel" />
        </label>
      </div>
      <div className="rx-form__row">
        <label htmlFor={field("kit")}>
          What do you sell?
          <select id={field("kit")} name="kit" defaultValue="">
            <option value="" disabled>
              Choose one
            </option>
            <option>Clothing and accessories</option>
            <option>Homeware, ceramics, gifts</option>
            <option>Furniture and interiors</option>
            <option>Something else</option>
          </select>
        </label>
        <label htmlFor={field("products")}>
          About how many products?
          <select id={field("products")} name="products" defaultValue="">
            <option value="" disabled>
              Choose one
            </option>
            <option>Up to 8</option>
            <option>9 to 25</option>
            <option>26 to 60</option>
            <option>More than 60</option>
          </select>
        </label>
      </div>
      <label htmlFor={field("message")}>
        Tell us about your shop
        <textarea id={field("message")} name="message" rows={4} required />
      </label>
      <div className="rx-form__foot">
        <button className="rx-btn" type="submit" disabled={status === "sending"}>
          {status === "sending" ? "Sending…" : whatsapp && !formReady ? "Send on WhatsApp" : email && !formReady ? "Send by email" : "Request a preview"}
        </button>
        {error ? (
          <p className="rx-form__note" role="alert">
            {error}
          </p>
        ) : null}
        {status === "failed" ? (
          <p className="rx-form__note" role="alert">
            That did not send. Please try again{email ? ` or email ${email}` : ""}.
          </p>
        ) : null}
        {status === "unavailable" ? (
          <p className="rx-form__note" role="status">
            This form is not switched on for this site yet, so nothing was sent.
          </p>
        ) : null}
      </div>
    </form>
  );
}

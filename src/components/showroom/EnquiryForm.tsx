"use client";

import { useId, useState, type FormEvent } from "react";
import { allProducts } from "@/config/catalog";
import { shop } from "@/config/brand";
import { track } from "@/lib/analytics";
import { EMAIL_RE, sendEnquiry, type SendResult } from "@/lib/enquiry";

type Status = "idle" | "sending" | SendResult;

type Props = {
  interest?: string;
  subject?: string;
  compact?: boolean;
  onDone?: () => void;
};

export function EnquiryForm({ interest, subject, compact = false, onDone }: Props) {
  const uid = useId();
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const phone = String(data.get("phone") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    const chosenInterest = String(data.get("interest") ?? interest ?? "").trim();

    if (name.length < 2) {
      setError("Please add your name.");
      form.querySelector<HTMLInputElement>('input[name="name"]')?.focus();
      return;
    }
    if (!EMAIL_RE.test(email)) {
      setError("Please check your email address.");
      form.querySelector<HTMLInputElement>('input[name="email"]')?.focus();
      return;
    }
    if (message.length < 5) {
      setError("Tell us a little about what you're looking for.");
      form.querySelector<HTMLTextAreaElement>('textarea[name="message"]')?.focus();
      return;
    }

    setStatus("sending");
    const result = await sendEnquiry({
      subject: subject ?? `Website enquiry — ${shop.name}`,
      fromName: `${shop.name} website`,
      name,
      email,
      phone,
      fields: {
        interest: chosenInterest,
        message,
        page: typeof window !== "undefined" ? window.location.href : "",
      },
    });
    setStatus(result);
    if (result === "sent") {
      track("enquiry_sent", chosenInterest ? { interest: chosenInterest } : undefined);
      form.reset();
      onDone?.();
    }
  }

  if (status === "sent") {
    return (
      <div className="form-card" role="status">
        <h3>Thank you — that reached us.</h3>
        <p>
          We answer enquiries within one working day.
          {shop.phone ? (
            <>
              {" "}If it is urgent, call <a href={`tel:${shop.phoneHref}`}>{shop.phone}</a>.
            </>
          ) : null}
        </p>
      </div>
    );
  }

  return (
    <form
      className={compact ? "panel-enquiry" : "form-card"}
      onSubmit={handleSubmit}
      noValidate
    >
      {compact ? (
        <h3>Ask about this piece</h3>
      ) : (
        <>
          <h3>Write to the shop</h3>
          <p>No newsletters. A real reply from the person who made or chose the piece.</p>
        </>
      )}

      <div className="form-grid">
        <div className="field">
          <label htmlFor={`${uid}-name`}>Name</label>
          <input id={`${uid}-name`} name="name" autoComplete="name" required />
        </div>
        <div className="field">
          <label htmlFor={`${uid}-email`}>Email</label>
          <input id={`${uid}-email`} name="email" type="email" autoComplete="email" required />
        </div>
        <div className="field">
          <label htmlFor={`${uid}-phone`}>Phone (optional)</label>
          <input id={`${uid}-phone`} name="phone" type="tel" autoComplete="tel" />
        </div>
        <div className="field">
          <label htmlFor={`${uid}-interest`}>Interested in</label>
          <select id={`${uid}-interest`} name="interest" defaultValue={interest ?? "Something else"}>
            {allProducts.map((product) => (
              <option key={product.slug} value={product.name}>
                {product.name}
              </option>
            ))}
            <option value="Something else">Something else</option>
            <option value="A private viewing">A private viewing</option>
          </select>
        </div>
        <div className="field field--full">
          <label htmlFor={`${uid}-message`}>Message</label>
          <textarea
            id={`${uid}-message`}
            name="message"
            rows={4}
            placeholder="Tell us what you have in mind, and when you would like to collect it."
            required
          />
        </div>

        {/* Honeypot — hidden from people, visible to naive bots. */}
        <div aria-hidden="true" style={{ position: "absolute", left: "-9999px" }}>
          <label htmlFor={`${uid}-bot`}>Leave this empty</label>
          <input id={`${uid}-bot`} name="botcheck" tabIndex={-1} autoComplete="off" />
        </div>

        <p className="form-note">
          We only use these details to reply to this enquiry. This is a concept demo; no payment is
          taken.
        </p>

        <div className="form-foot">
          <button type="submit" className="btn btn--primary" disabled={status === "sending"}>
            {status === "sending" ? "Sending…" : "Send enquiry"}
          </button>
          {error ? (
            <p className="form-status" data-state="failed" role="alert">
              {error}
            </p>
          ) : null}
          {status === "failed" ? (
            <p className="form-status" data-state="failed" role="alert">
              That did not send. Please try again
              {shop.email ? (
                <>
                  , or email <a href={`mailto:${shop.email}`}>{shop.email}</a>
                </>
              ) : null}
              .
            </p>
          ) : null}
          {status === "unavailable" ? (
            <p className="form-status" data-state="unavailable" role="status">
              Form delivery is not configured on this site yet, so nothing was sent.
              {shop.email ? (
                <>
                  {" "}Please email <a href={`mailto:${shop.email}`}>{shop.email}</a>.
                </>
              ) : null}
            </p>
          ) : null}
        </div>
      </div>
    </form>
  );
}

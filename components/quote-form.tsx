"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  buildMailtoHref,
  buildQuoteMessage,
  buildSmsHref,
  isQuoteContact,
  quoteOutcome,
  QUOTE_CONTACT_ERROR,
  QUOTE_NEED_EVENT,
  type QuoteOutcome,
  type QuoteRequest,
} from "@/lib/quote";
import { PARTY_TYPES, PHONE_DISPLAY, PHONE_E164, SERVICES } from "@/lib/site";

/** Visible chip copy. The value stored and emailed stays the service enum. */
function serviceLabel(value: string) {
  return value === "Servers" ? "Wait staff" : value;
}

type Draft = {
  message: string;
  sms: string;
  mailto: string | null;
};

function toggleValue(current: string[], value: string, single: boolean) {
  const selected = current.includes(value);
  if (single) return selected ? [] : [value];
  return selected ? current.filter((item) => item !== value) : [...current, value];
}

export function QuoteForm() {
  const [party, setParty] = useState<string[]>([]);
  const [services, setServices] = useState<string[]>([]);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [outcome, setOutcome] = useState<QuoteOutcome | null>(null);
  const [contactError, setContactError] = useState(false);
  const [formError, setFormError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);

  useEffect(() => {
    const onNeed = (event: Event) => {
      const need = (event as CustomEvent<string>).detail;
      if (!need) return;
      setServices((current) =>
        current.includes(need) ? current : [...current, need],
      );
    };
    window.addEventListener(QUOTE_NEED_EVENT, onNeed);
    return () => window.removeEventListener(QUOTE_NEED_EVENT, onNeed);
  }, []);

  async function copyMessage(message: string) {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setCopyFailed(false);
    } catch {
      setCopied(false);
      setCopyFailed(true);
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const form = event.currentTarget;
    const read = (name: string) => {
      const field = form.elements.namedItem(name);
      if (field instanceof HTMLInputElement) return field.value.trim();
      return "";
    };
    const request: QuoteRequest = {
      party,
      services,
      guests: read("guests"),
      date: read("date"),
      where: read("where"),
      name: read("name"),
      contact: read("contact"),
    };
    setDraft(null);
    setOutcome(null);
    setContactError(false);
    setFormError(false);
    if (!isQuoteContact(request.contact)) {
      setContactError(true);
      const field = form.elements.namedItem("contact");
      if (field instanceof HTMLInputElement) field.focus();
      return;
    }
    const message = buildQuoteMessage(request);
    const next: Draft = {
      message,
      sms: buildSmsHref(message),
      mailto: buildMailtoHref(message),
    };
    setSaving(true);
    setCopied(false);
    setCopyFailed(false);
    let result: QuoteOutcome | "invalid" = "unconfirmed";
    try {
      const response = await fetch("/api/quotes", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...request, company: read("company") }),
      });
      const body: unknown = await response.json().catch(() => null);
      result = quoteOutcome(response.status, body);
    } catch {
      // The request might have reached the server; don't claim a definite failure.
    } finally {
      setSaving(false);
    }
    if (result === "invalid") {
      setFormError(true);
      return;
    }
    setDraft(next);
    setOutcome(result);
  }

  return (
    <form id="qform" noValidate onSubmit={onSubmit}>
      <fieldset>
        <legend>What&apos;s the event?</legend>
        <div className="chips" data-name="party" data-single="">
          {PARTY_TYPES.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={party.includes(option)}
              onClick={() => setParty((current) => toggleValue(current, option, true))}
            >
              {option}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>What do you need?</legend>
        <div className="chips" data-name="need">
          {SERVICES.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={services.includes(option)}
              onClick={() =>
                setServices((current) => toggleValue(current, option, false))
              }
            >
              {serviceLabel(option)}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="row">
        <label>
          Guests
          <input name="guests" inputMode="numeric" placeholder="80" />
        </label>
        <label>
          Date
          <input name="date" type="date" />
        </label>
      </div>
      <label>
        Where
        <input name="where" placeholder="Town, or the venue" />
      </label>
      <div className="row">
        <label>
          Your name
          <input name="name" autoComplete="name" />
        </label>
        <label>
          Phone or email
          <input
            name="contact"
            required
            maxLength={200}
            aria-invalid={contactError || undefined}
            aria-describedby={contactError ? "quote-contact-error" : undefined}
            onChange={() => setContactError(false)}
          />
          {contactError ? (
            <span className="q-error" id="quote-contact-error" role="alert">{QUOTE_CONTACT_ERROR}</span>
          ) : null}
        </label>
      </div>
      <label className="hp" aria-hidden="true">
        Company
        <input name="company" tabIndex={-1} autoComplete="off" defaultValue="" />
      </label>
      {formError ? (
        <p className="q-error" role="alert">Please check your details, including the guest count and date, then try again.</p>
      ) : null}
      <button className="send btn btn-primary" type="submit" disabled={saving}>
        {saving ? "Sending…" : "Send the request"}
      </button>
      {draft && outcome ? (
        <div className="q-done" role="status">
          <p>
            {outcome === "notified"
              ? "Your request is saved, and an email notification was sent to PartyTenders."
              : outcome === "saved"
                ? "Your request is saved, but we couldn't confirm an email notification. You can also text PartyTenders."
                : `We couldn't confirm that your request was saved. Text PartyTenders at ${PHONE_DISPLAY}, or copy the note.`}
          </p>
          <p className="q-message">{draft.message}</p>
          <div className="q-actions">
            <a href={draft.sms}>Text PartyTenders</a>
            <button
              className="ghost"
              type="button"
              onClick={() => copyMessage(draft.message)}
            >
              {copied ? "Copied" : "Copy message"}
            </button>
            {draft.mailto ? (
              <a className="ghost" href={draft.mailto}>Email this request</a>
            ) : null}
          </div>
          {copyFailed ? (
            <p>Select the message above and copy it by hand.</p>
          ) : null}
        </div>
      ) : null}
      <p className="q-note">
        Or <a href={`sms:${PHONE_E164}`}>Text PartyTenders</a>.
      </p>
    </form>
  );
}

import { PHONE_E164, QUOTE_EMAIL } from "./site";

/**
 * What the quote form collects.
 * `POST /api/quotes` validates this shape, stores it, and emails Danielle.
 * The same text is what the visitor can still send by SMS.
 */
export type QuoteRequest = {
  party: string[];
  services: string[];
  guests: string;
  date: string;
  where: string;
  name: string;
  contact: string;
};

export const QUOTE_NEED_EVENT = "partytenders:need";
export const QUOTE_CONTACT_ERROR = "Enter a valid phone number or email address.";

/** Keep client and server in agreement; a contact is the only required detail. */
export function isQuoteEmail(value: string): boolean {
  const email = value.trim();
  return email.length <= 200 && /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email);
}

export function isQuoteContact(value: string): boolean {
  const contact = value.trim();
  if (isQuoteEmail(contact)) return true;
  if (contact.length > 200 || !/^\+?[\d\s().-]+$/.test(contact)) return false;
  const digits = contact.replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 15;
}

export type QuoteOutcome = "notified" | "saved" | "fallback" | "unconfirmed";

/** A network or unexpected response cannot establish that a save failed. */
export function quoteOutcome(status: number, body: unknown): QuoteOutcome | "invalid" {
  if (typeof body !== "object" || body === null) return "unconfirmed";
  const result = body as { ok?: unknown; reason?: unknown; stored?: unknown; notified?: unknown };
  if (status === 400 && result.ok === false && result.reason === "invalid") return "invalid";
  if (status >= 200 && status < 300 && result.ok === true && result.stored === true) {
    return result.notified === true ? "notified" : "saved";
  }
  if (result.ok === false && ["rate_limited", "unconfigured", "save_failed"].includes(String(result.reason))) {
    return "fallback";
  }
  return "unconfirmed";
}

export function buildQuoteMessage(request: QuoteRequest): string {
  const lines = [
    "Hi PartyTenders, I would like a quote.",
    request.party.length ? `Event: ${request.party.join(", ")}` : "",
    request.services.length ? `Services: ${request.services.join(", ")}` : "",
    request.guests ? `Guests: ${request.guests}` : "",
    request.date ? `Date: ${request.date}` : "",
    request.where ? `Location: ${request.where}` : "",
    request.name ? `Name: ${request.name}` : "",
    request.contact ? `Contact: ${request.contact}` : "",
  ];
  return lines.filter(Boolean).join("\n");
}

/** Same sms: shape the static site used, including the iOS `?&body` form. */
export function buildSmsHref(
  message: string,
  phone: string = PHONE_E164,
): string {
  return `sms:${phone}?&body=${encodeURIComponent(message)}`;
}

export function buildMailtoHref(
  message: string,
  email: string = QUOTE_EMAIL,
): string | null {
  // Never offer a compose action without a real, published recipient.
  if (!isQuoteEmail(email)) return null;
  const subject = encodeURIComponent("PartyTenders quote request");
  const body = encodeURIComponent(message);
  return `mailto:${encodeURIComponent(email.trim()).replace("%40", "@")}?subject=${subject}&body=${body}`;
}

/**
 * Phones and tablets can hand an sms: link to the messaging app.
 * Desktop browsers usually cannot, so the form offers copy and email there.
 */
export function canOpenSms(agent: {
  userAgent: string;
  maxTouchPoints?: number;
}): boolean {
  const { userAgent } = agent;
  const touch = agent.maxTouchPoints ?? 0;
  const iOS =
    /iPhone|iPad|iPod/i.test(userAgent) ||
    (/Macintosh/i.test(userAgent) && touch > 1);
  return iOS || /Android/i.test(userAgent);
}

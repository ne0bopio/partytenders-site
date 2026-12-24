import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildMailtoHref, buildQuoteMessage, buildSmsHref, quoteOutcome } from "./quote";

const full = {
  party: ["Wedding"],
  services: ["Bartenders", "Servers"],
  guests: "80",
  date: "2026-12-01",
  where: "Jersey City",
  name: "Alex",
  contact: "alex@example.com",
};

describe("buildQuoteMessage", () => {
  it("keeps the greeting and joins the filled lines", () => {
    assert.equal(
      buildQuoteMessage(full),
      [
        "Hi PartyTenders, I would like a quote.",
        "Event: Wedding",
        "Services: Bartenders, Servers",
        "Guests: 80",
        "Date: 2026-12-01",
        "Location: Jersey City",
        "Name: Alex",
        "Contact: alex@example.com",
      ].join("\n"),
    );
  });

  it("drops empty fields", () => {
    assert.equal(
      buildQuoteMessage({
        party: [],
        services: [],
        guests: "",
        date: "",
        where: "",
        name: "",
        contact: "",
      }),
      "Hi PartyTenders, I would like a quote.",
    );
  });
});

describe("quote links", () => {
  it("keeps the sms: body shape the phones already use", () => {
    const message = buildQuoteMessage(full);
    assert.equal(
      buildSmsHref(message),
      `sms:+14843582578?&body=${encodeURIComponent(message)}`,
    );
  });

  it("only opens a mailto draft with a known, valid recipient", () => {
    assert.equal(buildMailtoHref("Hello Danielle"), null);
    assert.equal(buildMailtoHref("Hello Danielle", "not-an-email"), null);
    assert.equal(
      buildMailtoHref("Hello Danielle", "quotes@example.com"),
      "mailto:quotes@example.com?subject=PartyTenders%20quote%20request&body=Hello%20Danielle",
    );
  });
});

describe("quote outcomes", () => {
  it("does not treat an HTTP success as proof of storage or notification", () => {
    assert.equal(quoteOutcome(200, { ok: true }), "unconfirmed");
    assert.equal(quoteOutcome(200, { ok: true, stored: false, notified: false }), "unconfirmed");
    assert.equal(quoteOutcome(200, { ok: true, stored: true, notified: false }), "saved");
    assert.equal(quoteOutcome(200, { ok: true, stored: true, notified: true }), "notified");
  });
  it("handles invalid input without invoking external fallback", () => {
    assert.equal(quoteOutcome(400, { ok: false, reason: "invalid" }), "invalid");
  });
  it("distinguishes known failure and uncertain responses", () => {
    assert.equal(quoteOutcome(503, { ok: false, reason: "unconfigured" }), "fallback");
    assert.equal(quoteOutcome(500, null), "unconfirmed");
  });
});

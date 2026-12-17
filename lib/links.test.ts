import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { HUB_LINKS, socialHandle } from "./links";
import {
  FACEBOOK_URL,
  FUSION_URL,
  INSTAGRAM_URL,
  PHONE_DISPLAY,
  PHONE_E164,
  QUOTE_EMAIL,
} from "./site";

describe("links hub", () => {
  it("features the website booking link and only verified contacts", () => {
    assert.deepEqual(
      HUB_LINKS.map((link) => link.href),
      [
        "/#quote",
        `tel:${PHONE_E164}`,
        INSTAGRAM_URL,
        FACEBOOK_URL,
        FUSION_URL,
      ],
    );
    assert.equal(HUB_LINKS[0]?.featured, true);
    assert.equal(HUB_LINKS[0]?.label, "Website");
    assert.equal(HUB_LINKS[0]?.detail, "Book an event");
    assert.equal(HUB_LINKS.filter((link) => link.featured).length, 1);
    assert.equal(HUB_LINKS[1]?.detail, PHONE_DISPLAY);
    assert.equal(socialHandle(INSTAGRAM_URL), "@partytenders_yourpartywetend");
    assert.equal(socialHandle(FACEBOOK_URL), "@eventsyourpartywetend");
    assert.equal(HUB_LINKS[2]?.detail, socialHandle(INSTAGRAM_URL));
    assert.equal(HUB_LINKS[3]?.detail, socialHandle(FACEBOOK_URL));
    assert.equal(QUOTE_EMAIL, "");
    assert.equal(
      HUB_LINKS.some((link) => link.href.startsWith("mailto:")),
      false,
    );
  });

  it("is the page behind /links", () => {
    const page = readFileSync(
      new URL("../app/links/page.tsx", import.meta.url),
      "utf8",
    );
    assert.match(page, /canonical:\s*"\/links"/);
    assert.match(page, /LinksHub/);
  });
});

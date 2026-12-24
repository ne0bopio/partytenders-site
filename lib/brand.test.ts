import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import {
  BRAND_HEADER_ON_DARK,
  BRAND_HEADER_ON_LIGHT,
  BRAND_LOGO_ASPECT,
  BRAND_LOGO_ON_DARK,
  BRAND_LOGO_ON_LIGHT,
} from "./brand";

function readBrand(file: string): string {
  return readFileSync(new URL(`../public/brand/${file}`, import.meta.url), "utf8");
}

describe("editorial wordmark assets", () => {
  it("points the white hero at the wine wordmark", () => {
    assert.equal(BRAND_LOGO_ON_LIGHT, "/brand/logo-full.svg");
    assert.ok(BRAND_LOGO_ASPECT > 6);
    const lockup = readBrand("logo-full.svg");
    assert.match(lockup, /#B91C3A/);
    assert.match(lockup, /aria-label="PartyTenders"/);
    assert.doesNotMatch(lockup, /mark-deco/);
    assert.doesNotMatch(lockup, /#F2E7D6/);
    assert.doesNotMatch(lockup, /#150B0E/);
    assert.ok(Math.abs(BRAND_LOGO_ASPECT - 950.55 / 128.03) < 0.001);
  });

  it("keeps white wordmarks for wine surfaces and the header cuts", () => {
    assert.equal(BRAND_LOGO_ON_DARK, "/brand/logo-full-light.svg");
    assert.equal(BRAND_HEADER_ON_LIGHT, "/brand/logo-header.svg");
    assert.equal(BRAND_HEADER_ON_DARK, "/brand/logo-header-light.svg");
    assert.match(readBrand("logo-full-light.svg"), /#FFFFFF/);
    assert.match(readBrand("logo-header.svg"), /#B91C3A/);
    assert.match(readBrand("logo-header-light.svg"), /#FFFFFF/);
    assert.doesNotMatch(readBrand("logo-full-light.svg"), /#F2E7D6/);
    assert.doesNotMatch(readBrand("logo-header-light.svg"), /#F2E7D6/);
  });
});

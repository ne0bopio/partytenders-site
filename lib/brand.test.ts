import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import {
  BRAND_LOGO_ASPECT,
  BRAND_LOGO_ON_DARK,
  BRAND_LOGO_ON_LIGHT,
  BRAND_MARK,
} from "./brand";

function readBrand(file: string): string {
  return readFileSync(new URL(`../public/brand/${file}`, import.meta.url), "utf8");
}

describe("draft logo assets", () => {
  it("points the white hero at the wine lockup", () => {
    assert.equal(BRAND_LOGO_ON_LIGHT, "/brand/logo-full.svg");
    assert.ok(BRAND_LOGO_ASPECT > 3);
    const lockup = readBrand("logo-full.svg");
    assert.match(lockup, /#242429/);
    assert.match(lockup, /#B91C3A/);
    assert.match(lockup, /Your party, we tend/);
    assert.match(lockup, /id="mark-deco"/);
    assert.ok(Math.abs(BRAND_LOGO_ASPECT - 761.75 / 224) < 0.001);
  });

  it("keeps the wine lockup and both marks", () => {
    assert.equal(BRAND_LOGO_ON_DARK, "/brand/logo-full-light.svg");
    assert.equal(BRAND_MARK, "/brand/logo-mark.svg");
    assert.match(readBrand("logo-full-light.svg"), /#FFFFFF/);
    assert.match(readBrand("logo-mark.svg"), /id="mark-deco"/);
    assert.match(readBrand("logo-mark.svg"), /#B91C3A/);
    assert.match(readBrand("logo-mark-light.svg"), /#FFFFFF/);
  });
});

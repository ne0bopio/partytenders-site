import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { shouldRotateFusion, wrapFusionSlide, type FusionRotationSignals } from "./fusion-carousel";

const visible: FusionRotationSignals = {
  enabled: true, inView: true, documentVisible: true, reducedMotion: false,
  hovered: false, focused: false,
};

describe("Fusion gallery rotation", () => {
  it("rotates only while visible and available for automatic motion", () => {
    assert.equal(shouldRotateFusion(visible), true);
    assert.equal(shouldRotateFusion({ ...visible, enabled: false }), false);
    assert.equal(shouldRotateFusion({ ...visible, inView: false }), false);
    assert.equal(shouldRotateFusion({ ...visible, documentVisible: false }), false);
    assert.equal(shouldRotateFusion({ ...visible, reducedMotion: true }), false);
    assert.equal(shouldRotateFusion({ ...visible, hovered: true }), false);
    assert.equal(shouldRotateFusion({ ...visible, focused: true }), false);
  });

  it("wraps in either direction", () => {
    assert.equal(wrapFusionSlide(3, 3), 0);
    assert.equal(wrapFusionSlide(-1, 3), 2);
    assert.equal(wrapFusionSlide(1, 3), 1);
  });
});

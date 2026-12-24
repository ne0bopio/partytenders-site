import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  FUSION_ROTATION_MS,
  isFusionStageVisible,
  shouldRotateFusion,
  startFusionRotation,
  wrapFusionSlide,
  type FusionRotationSignals,
} from "./fusion-carousel";

const visible: FusionRotationSignals = {
  enabled: true, inView: true, documentVisible: true, reducedMotion: false,
};

describe("Fusion gallery rotation", () => {
  it("rotates only while visible and available for automatic motion", () => {
    assert.equal(shouldRotateFusion(visible), true);
    assert.equal(shouldRotateFusion({ ...visible, enabled: false }), false);
    assert.equal(shouldRotateFusion({ ...visible, inView: false }), false);
    assert.equal(shouldRotateFusion({ ...visible, documentVisible: false }), false);
    assert.equal(shouldRotateFusion({ ...visible, reducedMotion: true }), false);
  });

  it("rotates despite a resting pointer or retained focus once Play is enabled", () => {
    const afterTouchOrHover = { ...visible, hovered: true, focused: true };
    assert.equal(shouldRotateFusion(afterTouchOrHover), true);
    assert.equal(shouldRotateFusion({ ...afterTouchOrHover, enabled: false }), false);
  });

  it("begins when part of the photograph is on screen, not the whole carousel", () => {
    assert.equal(isFusionStageVisible(true, .15), true);
    assert.equal(isFusionStageVisible(true, .4), true);
    assert.equal(isFusionStageVisible(true, .1), false);
    assert.equal(isFusionStageVisible(false, .5), false);
  });

  it("advances repeatedly and cancels cleanly when paused", (t) => {
    t.mock.timers.enable({ apis: ["setInterval"] });
    let slide = 0;
    const stop = startFusionRotation(() => { slide = wrapFusionSlide(slide + 1, 3); });
    t.mock.timers.tick(FUSION_ROTATION_MS - 1);
    assert.equal(slide, 0);
    t.mock.timers.tick(1);
    assert.equal(slide, 1);
    t.mock.timers.tick(FUSION_ROTATION_MS);
    assert.equal(slide, 2);
    t.mock.timers.tick(FUSION_ROTATION_MS);
    assert.equal(slide, 0);
    stop();
    t.mock.timers.tick(FUSION_ROTATION_MS * 2);
    assert.equal(slide, 0);
  });

  it("wraps in either direction", () => {
    assert.equal(wrapFusionSlide(3, 3), 0);
    assert.equal(wrapFusionSlide(-1, 3), 2);
    assert.equal(wrapFusionSlide(1, 3), 1);
  });
});

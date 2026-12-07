import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  classifyDrag,
  heroFrameSrc,
  heroFrameWidth,
  shouldLoadTurntable,
  wrapFrame,
  type TurntableSignals,
} from "./hero-runtime";

const open: TurntableSignals = {
  reducedMotion: false,
  saveData: false,
  effectiveType: "4g",
  downlink: 1.6,
};

describe("hero drag axis lock", () => {
  it("waits inside the slop so a tap does not rotate", () => {
    assert.equal(classifyDrag(3, -4), "pending");
    assert.equal(classifyDrag(0, 0), "pending");
  });

  it("locks a horizontal drag to rotate", () => {
    assert.equal(classifyDrag(28, 6), "rotate");
    assert.equal(classifyDrag(-36, 8), "rotate");
  });

  it("locks a vertical swipe to scroll", () => {
    assert.equal(classifyDrag(4, 30), "scroll");
    assert.equal(classifyDrag(-6, -40), "scroll");
  });

  it("prefers scroll when the axes are equal", () => {
    assert.equal(classifyDrag(18, 18), "scroll");
    assert.equal(classifyDrag(-22, 22), "scroll");
  });
});

describe("hero turntable loading", () => {
  it("loads the sequence on an ordinary 4G phone", () => {
    assert.equal(shouldLoadTurntable(open), true);
    assert.equal(shouldLoadTurntable({ reducedMotion: false, saveData: false }), true);
  });

  it("keeps the still when motion or the network is constrained", () => {
    assert.equal(shouldLoadTurntable({ ...open, reducedMotion: true }), false);
    assert.equal(shouldLoadTurntable({ ...open, saveData: true }), false);
    assert.equal(shouldLoadTurntable({ ...open, effectiveType: "2g" }), false);
    assert.equal(shouldLoadTurntable({ ...open, effectiveType: "slow-2g" }), false);
    assert.equal(shouldLoadTurntable({ ...open, downlink: 0.25 }), false);
  });

  it("picks the retina frame set only when the stage needs it", () => {
    assert.equal(heroFrameWidth(390, 2), 720);
    assert.equal(heroFrameWidth(440, 2), 720);
    assert.equal(heroFrameWidth(280, 1), 480);
    assert.equal(heroFrameWidth(390, 1), 480);
  });

  it("wraps the frame index and points at the matching file", () => {
    assert.equal(wrapFrame(0), 0);
    assert.equal(wrapFrame(64), 0);
    assert.equal(wrapFrame(-1), 63);
    assert.equal(heroFrameSrc(720, 0), "/hero/720/00.webp");
    assert.equal(heroFrameSrc(480, 63), "/hero/480/63.webp");
    assert.equal(heroFrameSrc(720, -1), "/hero/720/63.webp");
  });
});

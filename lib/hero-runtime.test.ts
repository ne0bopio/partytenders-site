import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { classifyDrag, isSoftwareRenderer, presentationIsSmooth, shouldMountHero3D, type HeroSignals } from "./hero-runtime";

const phone: HeroSignals = {
  reducedMotion: false,
  webgl: true,
  saveData: false,
  deviceMemory: 4,
  hardwareConcurrency: 8,
  effectiveType: "4g",
  downlink: 1.6,
  softwareRenderer: false,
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

describe("hero 3D gate", () => {
  it("runs on a mid-range phone with a real GPU and 4G", () => {
    assert.equal(shouldMountHero3D(phone), true);
  });

  it("stays on the poster when the device cannot run the scene cleanly", () => {
    assert.equal(shouldMountHero3D({ ...phone, reducedMotion: true }), false);
    assert.equal(shouldMountHero3D({ ...phone, webgl: false }), false);
    assert.equal(shouldMountHero3D({ ...phone, saveData: true }), false);
    assert.equal(shouldMountHero3D({ ...phone, softwareRenderer: true }), false);
    assert.equal(shouldMountHero3D({ ...phone, effectiveType: "2g" }), false);
    assert.equal(shouldMountHero3D({ ...phone, effectiveType: "slow-2g" }), false);
    assert.equal(shouldMountHero3D({ ...phone, downlink: 0.3 }), false);
    assert.equal(shouldMountHero3D({ ...phone, deviceMemory: 2 }), false);
    assert.equal(shouldMountHero3D({ ...phone, hardwareConcurrency: 2 }), false);
  });

  it("does not treat a missing network or memory hint as a weak device", () => {
    assert.equal(
      shouldMountHero3D({
        reducedMotion: false,
        webgl: true,
        saveData: false,
      }),
      true,
    );
  });

  it("lets an explicit query force the poster or the live scene", () => {
    assert.equal(shouldMountHero3D({ ...phone, forced: "poster" }), false);
    assert.equal(shouldMountHero3D({ ...phone, webgl: false, forced: "live" }), false);
    assert.equal(shouldMountHero3D({ ...phone, saveData: true, forced: "live" }), true);
  });

  it("recognises software renderers", () => {
    assert.equal(isSoftwareRenderer("ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device))"), true);
    assert.equal(isSoftwareRenderer("llvmpipe (LLVM 15.0.7)"), true);
    assert.equal(isSoftwareRenderer("ANGLE (Apple, Apple M2, OpenGL 4.1)"), false);
  });
});

describe("hero presentation frame budget", () => {
  it("accepts a steady 30fps warmup", () => {
    assert.equal(presentationIsSmooth(Array(12).fill(33)), true);
  });

  it("rejects a warmup that would play back under 24fps", () => {
    assert.equal(presentationIsSmooth(Array(12).fill(50)), false);
  });

  it("ignores a single long frame and rejects a slow tail", () => {
    const oneSpike = [16, 16, 16, 16, 16, 16, 16, 16, 16, 120];
    assert.equal(presentationIsSmooth(oneSpike), true);
    const hitchy = [16, 16, 28, 40, 70, 72, 80, 90, 16, 20];
    assert.equal(presentationIsSmooth(hitchy), false);
  });

  it("needs a full warmup sample", () => {
    assert.equal(presentationIsSmooth([16, 16, 16]), false);
  });
});

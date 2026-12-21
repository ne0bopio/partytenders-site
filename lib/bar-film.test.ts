import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { shouldAutoplayFilm } from "./bar-film";

describe("bar film autoplay", () => {
  it("plays when motion and data are unrestricted", () => {
    assert.equal(shouldAutoplayFilm({ reducedMotion: false, saveData: false }), true);
  });

  it("stays on the poster when the visitor prefers reduced motion", () => {
    assert.equal(shouldAutoplayFilm({ reducedMotion: true, saveData: false }), false);
  });

  it("stays on the poster when Save-Data is on", () => {
    assert.equal(shouldAutoplayFilm({ reducedMotion: false, saveData: true }), false);
  });
});

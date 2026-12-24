export const FUSION_ROTATION_MS = 4200;
export const FUSION_VISIBLE_THRESHOLD = .15;

export function wrapFusionSlide(index: number, count: number): number {
  return ((index % count) + count) % count;
}

export type FusionRotationSignals = {
  enabled: boolean;
  inView: boolean;
  documentVisible: boolean;
  reducedMotion: boolean;
};

/** Observe the actual image stage, not the larger collection of captions and controls. */
export function isFusionStageVisible(intersecting: boolean, ratio: number): boolean {
  return intersecting && ratio >= FUSION_VISIBLE_THRESHOLD;
}

/** Pointer position and persistent control focus must never silently block explicit play. */
export function shouldRotateFusion(signals: FusionRotationSignals): boolean {
  return signals.enabled && signals.inView && signals.documentVisible && !signals.reducedMotion;
}

/** The repeating timer is disposed whenever autoplay is paused, offscreen or unmounted. */
export function startFusionRotation(tick: () => void): () => void {
  const timer = globalThis.setInterval(tick, FUSION_ROTATION_MS);
  return () => globalThis.clearInterval(timer);
}

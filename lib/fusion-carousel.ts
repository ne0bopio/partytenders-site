export const FUSION_ROTATION_MS = 5500;

export function wrapFusionSlide(index: number, count: number): number {
  return ((index % count) + count) % count;
}

export type FusionRotationSignals = {
  enabled: boolean;
  inView: boolean;
  documentVisible: boolean;
  reducedMotion: boolean;
  hovered: boolean;
  focused: boolean;
};

/** Rotation should only consume time when the visitor can see it and hasn't paused it. */
export function shouldRotateFusion(signals: FusionRotationSignals): boolean {
  return signals.enabled && signals.inView && signals.documentVisible &&
    !signals.reducedMotion && !signals.hovered && !signals.focused;
}

/** Idle turntable speed, frames per second. A full turn is about 14 seconds. */
export const SPIN_FRAMES_PER_SEC = 4.6;

/** Frames advanced per pixel of horizontal drag. */
export const FRAMES_PER_PX = 0.11;

/** Largest fling, in frames per second. */
export const MAX_FLING = 28;

export const HERO_FRAME_COUNT = 64;

export const HERO_STILL_SIZES = "(min-width: 1024px) 420px, 70vw";

export const HERO_STILL_AVIF_SRCSET = "/hero/still-480.avif 480w, /hero/still-720.avif 720w";

export const HERO_STILL_WEBP_SRCSET = "/hero/still-480.webp 480w, /hero/still-720.webp 720w";

export const HERO_STILL_WEBP = "/hero/still-720.webp";

export type DragAxis = "pending" | "rotate" | "scroll";

/**
 * Touch axis lock. Horizontal travel scrubs the turntable; vertical travel
 * belongs to the page. A tie prefers scroll so a swipe is never stolen.
 */
export function classifyDrag(dx: number, dy: number, slop = 10): DragAxis {
  const adx = Math.abs(dx);
  const ady = Math.abs(dy);
  if (adx < slop && ady < slop) return "pending";
  return adx > ady ? "rotate" : "scroll";
}

export function wrapFrame(frame: number, count = HERO_FRAME_COUNT): number {
  const mod = frame % count;
  return mod < 0 ? mod + count : mod;
}

/** 720 covers a retina phone; 480 is enough when the stage is small on screen. */
export function heroFrameWidth(cssWidth: number, dpr: number): 480 | 720 {
  return cssWidth * Math.min(Math.max(dpr, 1), 2) > 560 ? 720 : 480;
}

export function heroFrameSrc(width: 480 | 720, index: number): string {
  const frame = String(Math.round(wrapFrame(index)) % HERO_FRAME_COUNT).padStart(2, "0");
  return `/hero/${width}/${frame}.webp`;
}

export type TurntableSignals = {
  reducedMotion: boolean;
  saveData: boolean;
  effectiveType?: string;
  /** Megabits per second, when the browser reports it. */
  downlink?: number;
};

/** The still is always shown. The frame sequence stays unloaded on a constrained network. */
export function shouldLoadTurntable(signals: TurntableSignals): boolean {
  if (signals.reducedMotion || signals.saveData) return false;
  const network = signals.effectiveType;
  if (network === "slow-2g" || network === "2g") return false;
  const downlink = signals.downlink;
  if (typeof downlink === "number" && downlink > 0 && downlink < 0.4) return false;
  return true;
}

type HeroConnection = {
  saveData?: boolean;
  effectiveType?: string;
  downlink?: number;
};

export function readTurntableSignals(): TurntableSignals {
  const nav = navigator as Navigator & { connection?: HeroConnection };
  const connection = nav.connection;
  return {
    reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    saveData: connection?.saveData === true,
    effectiveType: connection?.effectiveType,
    downlink: connection?.downlink,
  };
}

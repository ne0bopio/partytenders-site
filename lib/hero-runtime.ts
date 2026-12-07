/** Idle yaw speed once a drag has settled, radians per second. */
export const AUTO_SPIN = 0.16;

/** Radians of yaw applied per pixel of horizontal drag. */
export const YAW_PER_PX = 0.0054;

/** Resting yaw. The static poster is rendered from this angle. */
export const HERO_YAW = 0.18;

/**
 * Frames dropped after the shaders compile. The first ones still include
 * the upload and the resize spike.
 */
export const WARMUP_DISCARD = 4;

/** Frames that must look smooth before the canvas is allowed to fade in. */
export const WARMUP_KEEP = 12;

/** Median frame rate required during the hidden warmup. */
export const MIN_PRESENT_FPS = 24;

/** 80th percentile frame time. Above this the glass would hitch on screen. */
export const MAX_PRESENT_FRAME_MS = 58;

/** Compile plus warmup. Past this the poster stays and the canvas is removed. */
export const PRESENT_BUDGET_MS = 4500;

/** Download plus compile plus warmup, measured from the moment 3D is allowed. */
export const MOUNT_BUDGET_MS = 8000;

export const heroMotion = {
  x: 0,
  y: 0,
  scroll: 0,
  /** Absolute yaw of the glass. Integrated by the render loop while idle. */
  yaw: HERO_YAW,
  /** Radians per second. Eases back toward AUTO_SPIN after a drag. */
  spinVelocity: 0,
  dragging: false,
  /** False until the crossfade has finished, so the pose matches the poster. */
  presented: false,
};

export type HeroQuality = "high" | "low";

export type DragAxis = "pending" | "rotate" | "scroll";

/**
 * Touch axis lock. Horizontal travel rotates the coupe; vertical travel
 * belongs to the page. A tie prefers scroll so a swipe is never stolen.
 */
export function classifyDrag(dx: number, dy: number, slop = 10): DragAxis {
  const adx = Math.abs(dx);
  const ady = Math.abs(dy);
  if (adx < slop && ady < slop) return "pending";
  return adx > ady ? "rotate" : "scroll";
}

export function canUseWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    return gl !== null;
  } catch {
    return false;
  }
}

export function detectHeroQuality(): HeroQuality {
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  const narrow = window.matchMedia("(max-width: 859px)").matches;
  const saveData = nav.connection?.saveData === true;
  const memory = nav.deviceMemory;
  if (narrow || saveData || (memory !== undefined && memory <= 4)) return "low";
  return "high";
}

export function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export type HeroForce = "live" | "poster" | null;

export type HeroSignals = {
  reducedMotion: boolean;
  webgl: boolean;
  saveData: boolean;
  deviceMemory?: number;
  hardwareConcurrency?: number;
  effectiveType?: string;
  /** Megabits per second, when the browser reports it. */
  downlink?: number;
  softwareRenderer?: boolean;
  forced?: HeroForce;
};

/**
 * Whether to download three.js at all.
 * A later frame-time check can still abandon the canvas after it mounts.
 */
export function shouldMountHero3D(signals: HeroSignals): boolean {
  if (signals.forced === "poster") return false;
  if (signals.forced === "live") return signals.webgl;
  if (!signals.webgl || signals.reducedMotion) return false;
  if (signals.saveData || signals.softwareRenderer) return false;
  const network = signals.effectiveType;
  if (network === "slow-2g" || network === "2g") return false;
  const downlink = signals.downlink;
  if (typeof downlink === "number" && downlink > 0 && downlink < 0.45) return false;
  const memory = signals.deviceMemory;
  if (typeof memory === "number" && memory > 0 && memory <= 2) return false;
  const cores = signals.hardwareConcurrency;
  if (typeof cores === "number" && cores > 0 && cores <= 2) return false;
  return true;
}

/** True when the renderer string is a software GPU (SwiftShader, llvmpipe, …). */
export function isSoftwareRenderer(renderer: string): boolean {
  return /swiftshader|llvmpipe|softpipe|software|microsoft basic render/i.test(renderer);
}

/**
 * Median frame rate must hold, and the slower tail must not hitch.
 * A single long frame is ignored so one garbage-collection pause does not
 * throw away a scene that is otherwise smooth.
 */
export function presentationIsSmooth(
  frameMs: readonly number[],
  minFps = MIN_PRESENT_FPS,
  maxFrameMs = MAX_PRESENT_FRAME_MS,
): boolean {
  if (frameMs.length < 6) return false;
  const sorted = [...frameMs].sort((a, b) => a - b);
  const mid = sorted[Math.floor(sorted.length / 2)] ?? Number.POSITIVE_INFINITY;
  const tailIndex = Math.min(sorted.length - 1, Math.ceil(sorted.length * 0.8) - 1);
  const tail = sorted[tailIndex] ?? Number.POSITIVE_INFINITY;
  if (mid <= 0) return false;
  return 1000 / mid >= minFps && tail <= maxFrameMs;
}

type HeroConnection = {
  saveData?: boolean;
  effectiveType?: string;
  downlink?: number;
};

export function readHeroForce(): HeroForce {
  const value = new URLSearchParams(window.location.search).get("hero");
  if (value === "3d" || value === "live") return "live";
  if (value === "poster" || value === "static") return "poster";
  return null;
}

export function inspectWebGL(): { webgl: boolean; software: boolean } {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    if (!gl) return { webgl: false, software: false };
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    let software = false;
    if (ext) {
      const renderer = gl.getParameter(ext.UNMASKED_RENDERER_WEBGL);
      if (typeof renderer === "string") software = isSoftwareRenderer(renderer);
    }
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return { webgl: true, software };
  } catch {
    return { webgl: false, software: false };
  }
}

export function readHeroSignals(gl: { webgl: boolean; software: boolean }): HeroSignals {
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: HeroConnection;
  };
  const connection = nav.connection;
  return {
    reducedMotion: prefersReducedMotion(),
    webgl: gl.webgl,
    saveData: connection?.saveData === true,
    deviceMemory: nav.deviceMemory,
    hardwareConcurrency: navigator.hardwareConcurrency,
    effectiveType: connection?.effectiveType,
    downlink: connection?.downlink,
    softwareRenderer: gl.software,
    forced: readHeroForce(),
  };
}

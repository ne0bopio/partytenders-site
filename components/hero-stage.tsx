"use client";

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import {
  classifyDrag,
  FRAMES_PER_PX,
  HERO_FRAME_COUNT,
  HERO_STILL_AVIF_SRCSET,
  HERO_STILL_SIZES,
  HERO_STILL_WEBP,
  HERO_STILL_WEBP_SRCSET,
  heroFrameSrc,
  heroFrameWidth,
  MAX_FLING,
  readTurntableSignals,
  shouldLoadTurntable,
  SPIN_FRAMES_PER_SEC,
  wrapFrame,
  type DragAxis,
} from "@/lib/hero-runtime";

const ALT = "Espresso martini with a tan crema and three coffee beans, in a brass-rimmed glass.";

type Gesture = {
  id: number;
  touch: boolean;
  axis: DragAxis;
  originX: number;
  originY: number;
  lastX: number;
  lastT: number;
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function damp(current: number, target: number, lambda: number, dt: number): number {
  return current + (target - current) * (1 - Math.exp(-lambda * dt));
}

export function HeroStage() {
  const stageRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const gesture = useRef<Gesture | null>(null);
  const frame = useRef(0);
  const velocity = useRef(SPIN_FRAMES_PER_SEC);
  const shown = useRef(-1);
  const width = useRef<480 | 720>(720);
  const dragging = useRef(false);
  const [live, setLive] = useState(false);
  const [grabbing, setGrabbing] = useState(false);

  useEffect(() => {
    let cancel = false;
    const arm = () => {
      if (cancel) return;
      if (!shouldLoadTurntable(readTurntableSignals())) return;
      const stage = stageRef.current;
      const cssWidth = stage?.clientWidth || 360;
      const dpr = window.devicePixelRatio || 1;
      const chosen = heroFrameWidth(cssWidth, dpr);
      width.current = chosen;
      const urls = Array.from({ length: HERO_FRAME_COUNT }, (_, index) => heroFrameSrc(chosen, index));
      Promise.all(
        urls.map(
          (src) =>
            new Promise<void>((resolve, reject) => {
              const image = new Image();
              image.decoding = "async";
              image.onload = () => {
                image.decode().then(() => resolve()).catch(() => resolve());
              };
              image.onerror = () => reject(new Error("frame"));
              image.src = src;
            }),
        ),
      )
        .then(() => {
          if (cancel) return;
          const img = imgRef.current;
          const picture = img?.parentElement;
          if (!img || !picture) return;
          picture.querySelectorAll("source").forEach((source) => source.remove());
          img.srcset = "";
          img.sizes = "";
          frame.current = 0;
          shown.current = 0;
          img.src = heroFrameSrc(chosen, 0);
          setLive(true);
        })
        .catch(() => {
          /* The still stays. A failed frame must not blank the glass. */
        });
    };
    const idle = window.requestIdleCallback?.(arm, { timeout: 800 });
    const timer = idle === undefined ? window.setTimeout(arm, 240) : undefined;
    return () => {
      cancel = true;
      if (idle !== undefined) window.cancelIdleCallback?.(idle);
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (!live) return;
    const stage = stageRef.current;
    let onScreen = true;
    let visible = document.visibilityState === "visible";
    let raf = 0;
    let last = performance.now();

    const paint = (index: number) => {
      if (index === shown.current) return;
      shown.current = index;
      const img = imgRef.current;
      if (img) img.src = heroFrameSrc(width.current, index);
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (!onScreen || !visible) {
        last = now;
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!dragging.current) {
        velocity.current = damp(velocity.current, SPIN_FRAMES_PER_SEC, 2.4, dt);
        frame.current = wrapFrame(frame.current + velocity.current * dt);
      }
      paint(Math.round(frame.current) % HERO_FRAME_COUNT);
    };
    raf = requestAnimationFrame(tick);

    const observer = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry?.isIntersecting ?? false;
      },
      { threshold: 0.08 },
    );
    if (stage) observer.observe(stage);
    const onVisibility = () => {
      visible = document.visibilityState === "visible";
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [live]);

  function releaseGesture(pointerId: number) {
    const current = gesture.current;
    if (!current || current.id !== pointerId) return;
    gesture.current = null;
    dragging.current = false;
    setGrabbing(false);
  }

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (!live) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const touch = event.pointerType === "touch";
    gesture.current = {
      id: event.pointerId,
      touch,
      axis: touch ? "pending" : "rotate",
      originX: event.clientX,
      originY: event.clientY,
      lastX: event.clientX,
      lastT: performance.now(),
    };
    if (!touch) {
      event.currentTarget.setPointerCapture(event.pointerId);
      dragging.current = true;
      setGrabbing(true);
    }
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const current = gesture.current;
    if (!current || current.id !== event.pointerId || current.axis === "scroll") return;

    if (current.axis === "pending") {
      const axis = classifyDrag(event.clientX - current.originX, event.clientY - current.originY);
      if (axis === "pending") return;
      if (axis === "scroll") {
        current.axis = "scroll";
        gesture.current = null;
        dragging.current = false;
        setGrabbing(false);
        return;
      }
      current.axis = "rotate";
      event.currentTarget.setPointerCapture(event.pointerId);
      dragging.current = true;
      setGrabbing(true);
    }

    const now = performance.now();
    const dt = Math.max(0.016, (now - current.lastT) / 1000);
    const dx = event.clientX - current.lastX;
    const delta = dx * FRAMES_PER_PX;
    frame.current = wrapFrame(frame.current + delta);
    velocity.current = clamp(delta / dt, -MAX_FLING, MAX_FLING);
    current.lastX = event.clientX;
    current.lastT = now;
    const index = Math.round(frame.current) % HERO_FRAME_COUNT;
    if (index !== shown.current) {
      shown.current = index;
      const img = imgRef.current;
      if (img) img.src = heroFrameSrc(width.current, index);
    }
  }

  const stageClass = ["hero-stage", live ? "is-live" : "", grabbing ? "is-dragging" : ""].filter(Boolean).join(" ");

  return (
    <div
      className={stageClass}
      data-hero={live ? "spin" : "still"}
      ref={stageRef}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={(event) => releaseGesture(event.pointerId)}
      onPointerCancel={(event) => releaseGesture(event.pointerId)}
      onLostPointerCapture={(event) => releaseGesture(event.pointerId)}
    >
      <picture>
        <source type="image/avif" srcSet={HERO_STILL_AVIF_SRCSET} sizes={HERO_STILL_SIZES} />
        <img
          ref={imgRef}
          src={HERO_STILL_WEBP}
          srcSet={HERO_STILL_WEBP_SRCSET}
          sizes={HERO_STILL_SIZES}
          alt={ALT}
          width={720}
          height={1280}
          fetchPriority="high"
          decoding="async"
          draggable={false}
          className="hero-photo"
        />
      </picture>
    </div>
  );
}

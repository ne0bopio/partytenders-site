"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Photo } from "@/components/photo";
import { FUSION_VISIBLE_THRESHOLD, isFusionStageVisible, shouldRotateFusion, startFusionRotation, wrapFusionSlide } from "@/lib/fusion-carousel";

const PHOTOS = [
  {
    src: "/fotos/fusion-cart-close.webp",
    alt: "The Fusion Mixology Cart with its branded front and bar tools at an outdoor event",
    caption: "The mobile cart",
    objectPosition: "50% 65%",
  },
  {
    src: "/fotos/fusion-cocktail-details.webp",
    alt: "Two pink cocktails and an array of fresh berries, citrus, pineapple and fruit garnishes",
    caption: "Fresh ingredients",
    objectPosition: "50% 13%",
  },
  {
    src: "/fotos/fusion-cart-event.webp",
    alt: "The Fusion Mixology Cart set up on a lawn outside an event venue",
    caption: "On location",
    objectPosition: "50% 55%",
  },
] as const;

const count = PHOTOS.length;
const formatNumber = (number: number) => String(number).padStart(2, "0");

function subscribeMotion(onChange: () => void) {
  const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
  preference.addEventListener("change", onChange);
  return () => preference.removeEventListener("change", onChange);
}
const readMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const serverMotion = () => true;

function subscribeVisibility(onChange: () => void) {
  document.addEventListener("visibilitychange", onChange);
  return () => document.removeEventListener("visibilitychange", onChange);
}
const readVisibility = () => !document.hidden;
const serverVisibility = () => false;

function Chevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg width="22" height="20" viewBox="0 0 24 20" fill="none" aria-hidden="true">
      <path
        d={direction === "left" ? "M20 10H4m7-7-7 7 7 7" : "M4 10h16m-7-7 7 7-7 7"}
        stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"
      />
    </svg>
  );
}

export function FusionCarousel() {
  const stage = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [enabled, setEnabled] = useState(true);
  const [inView, setInView] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const reducedMotion = useSyncExternalStore(subscribeMotion, readMotion, serverMotion);
  const documentVisible = useSyncExternalStore(subscribeVisibility, readVisibility, serverVisibility);
  const playing = shouldRotateFusion({enabled, inView, documentVisible, reducedMotion});

  useEffect(() => {
    const element = stage.current;
    if (!element) return;

    if (typeof window.IntersectionObserver === "function") {
      const observer = new IntersectionObserver(([entry]) => {
        setInView(isFusionStageVisible(entry.isIntersecting, entry.intersectionRatio));
      }, { threshold: [0, FUSION_VISIBLE_THRESHOLD] });
      observer.observe(element);
      return () => observer.disconnect();
    }

    // Older embedded browsers: use viewport overlap instead of disabling autoplay forever.
    function measure() {
      const rect = element!.getBoundingClientRect();
      const width = Math.max(0, Math.min(rect.right, window.innerWidth) - Math.max(rect.left, 0));
      const height = Math.max(0, Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0));
      const area = rect.width * rect.height;
      setInView(isFusionStageVisible(area > 0 && width * height > 0, area > 0 ? width * height / area : 0));
    }
    measure();
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, []);

  useEffect(() => {
    if (!playing) return;
    return startFusionRotation(() => {
      setIndex((current) => wrapFusionSlide(current + 1, count));
    });
  }, [playing]);

  function goTo(next: number) {
    const target = wrapFusionSlide(next, count);
    // Manual navigation takes priority until the visitor explicitly resumes autoplay.
    setEnabled(false);
    setIndex(target);
    setAnnouncement(`${formatNumber(target + 1)} of ${count}: ${PHOTOS[target].caption}`);
  }

  return (
    <div
      className="fusion-gallery reveal"
      role="region"
      aria-roledescription="carousel"
      aria-label="Fusion Mixology Cart photos"
      onFocusCapture={(event) => {
        // Keyboard navigation pauses autoplay until the visitor presses Play.
        // Passive hover and tap-induced focus (notably Safari) do not suspend it.
        if (event.target.matches(":focus-visible")) setEnabled(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          goTo(index + (event.key === "ArrowLeft" ? -1 : 1));
        }
      }}
    >
      <div className="fusion-gallery-top" aria-hidden="true">
        <span>From the cart</span><span>Fusion / 0{count}</span>
      </div>
      <div className="fusion-stage" ref={stage}>
        {PHOTOS.map((photo, slide) => (
          <div
            className={`fusion-slide${slide === index ? " is-current" : ""}`}
            key={photo.src}
            role="group"
            aria-roledescription="slide"
            aria-label={`${slide + 1} of ${count}`}
            aria-hidden={slide !== index}
          >
            <Photo
              src={photo.src}
              alt={photo.alt}
              objectPosition={photo.objectPosition}
              sizes="(min-width: 1296px) 620px, (min-width: 860px) 52vw, 90vw"
              loading="lazy"
            />
          </div>
        ))}
      </div>
      <div className="fusion-gallery-meta">
        <div className="fusion-gallery-caption">
          <span className="fusion-gallery-number">{formatNumber(index + 1)} / {formatNumber(count)}</span>
          <span className="fusion-gallery-title">{PHOTOS[index].caption}</span>
        </div>
        <div className="fusion-gallery-controls">
          <button
            type="button"
            className="fusion-rotation"
            disabled={reducedMotion}
            aria-label={reducedMotion ? "Automatic rotation is off for reduced motion" : enabled ? "Pause photo rotation" : "Play photo rotation"}
            onClick={() => setEnabled((value) => !value)}
          >
            {reducedMotion ? "Auto off" : enabled ? "Pause" : "Play"}
          </button>
          <button type="button" className="fusion-arrow" aria-label="Previous Fusion photo" onClick={() => goTo(index - 1)}>
            <Chevron direction="left" />
          </button>
          <button type="button" className="fusion-arrow" aria-label="Next Fusion photo" onClick={() => goTo(index + 1)}>
            <Chevron direction="right" />
          </button>
        </div>
      </div>
      <div className="fusion-gallery-pagination" role="group" aria-label="Choose a photo">
        {PHOTOS.map((photo, slide) => (
          <button
            type="button"
            key={photo.src}
            className={slide === index ? "is-current" : ""}
            aria-label={`Show Fusion photo ${slide + 1}: ${photo.caption}`}
            aria-current={slide === index ? "true" : undefined}
            onClick={() => goTo(slide)}
          >
            <span />
          </button>
        ))}
      </div>
      <span className="album-live" aria-live="polite" aria-atomic="true">{announcement}</span>
    </div>
  );
}

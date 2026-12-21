"use client";

import { useRef, useState, type PointerEvent, type TransitionEvent } from "react";
import { Photo } from "@/components/photo";

const PHOTOS = [
  {
    src: "/fotos/venue-flores.jpg",
    alt: "Wine on ice at a ballroom wedding under a ceiling of flowers",
    objectPosition: "50% 58%",
  },
  {
    src: "/fotos/pour.jpg",
    alt: "A bartender pouring champagne before a reception",
    objectPosition: "68% 42%",
  },
  {
    src: "/media/bartender-pour-1080.jpg",
    alt: "A PartyTenders bartender in a black suit pours a cocktail into a jigger on a white bar, with dried orange slices and cinnamon sticks",
    objectPosition: "50% 38%",
    sources: {
      avif: "/media/bartender-pour-800.avif 800w, /media/bartender-pour-1080.avif 1080w",
      webp: "/media/bartender-pour-800.webp 800w, /media/bartender-pour-1080.webp 1080w",
    },
  },
  {
    src: "/fotos/patio-bar.jpg",
    alt: "A bartender behind an outdoor stone bar stocked for a party",
    objectPosition: "50% 42%",
  },
  {
    src: "/fotos/barra-50.jpg",
    alt: "Wine, liquor and garnish set out on a portable bar with candles",
    objectPosition: "55% 48%",
  },
  {
    src: "/fotos/fiesta-bar.jpg",
    alt: "A bartender beside a PartyTenders bar set for a backyard party",
    objectPosition: "58% 40%",
  },
] as const;

function Arrow({ dir }: { dir: "prev" | "next" }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" className={dir === "next" ? "is-next" : undefined}>
      <path
        d="M14.5 5.5 L8 12 l6.5 6.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
    </svg>
  );
}

export function EventCarousel() {
  const count = PHOTOS.length;
  const slides = [PHOTOS[count - 1], ...PHOTOS, PHOTOS[0]];
  const [index, setIndex] = useState(1);
  const [motion, setMotion] = useState(true);
  const start = useRef<{ x: number; y: number; id: number } | null>(null);
  const real = index === 0 ? count - 1 : index === count + 1 ? 0 : index - 1;

  function go(delta: number) {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setMotion(!reduce);
    setIndex((current) => {
      if (current === 0 || current === count + 1) return current;
      let next = current + delta;
      if (reduce) {
        if (next < 1) next = count;
        if (next > count) next = 1;
      } else {
        next = Math.min(count + 1, Math.max(0, next));
      }
      return next;
    });
  }

  function onTransitionEnd(event: TransitionEvent<HTMLDivElement>) {
    if (event.propertyName !== "transform" || event.target !== event.currentTarget) return;
    if (index !== 0 && index !== count + 1) return;
    setMotion(false);
    setIndex(index === 0 ? count : 1);
    requestAnimationFrame(() => setMotion(true));
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    start.current = { x: event.clientX, y: event.clientY, id: event.pointerId };
  }

  function onPointerUp(event: PointerEvent<HTMLDivElement>) {
    const origin = start.current;
    start.current = null;
    if (!origin || origin.id !== event.pointerId) return;
    const dx = event.clientX - origin.x;
    const dy = event.clientY - origin.y;
    if (Math.abs(dx) < 48 || Math.abs(dx) <= Math.abs(dy)) return;
    go(dx < 0 ? 1 : -1);
  }

  return (
    <div className="events-carousel">
      <div
        className="events-frame frame"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div className="events-window">
          <div
            className="events-track"
            style={{
              transform: `translateX(-${index * 100}%)`,
              transition: motion ? undefined : "none",
            }}
            onTransitionEnd={onTransitionEnd}
          >
            {slides.map((photo, slide) => (
              <figure key={`${photo.src}-${slide}`} className="events-slide" aria-hidden={slide !== index}>
                <Photo
                  src={photo.src}
                  alt={photo.alt}
                  objectPosition={photo.objectPosition}
                  sizes="(min-width: 860px) 760px, 92vw"
                  loading="lazy"
                  sources={"sources" in photo ? photo.sources : undefined}
                />
              </figure>
            ))}
          </div>
        </div>
      </div>
      <div className="events-controls">
        <button type="button" onClick={() => go(-1)} aria-label="Previous photo">
          <Arrow dir="prev" />
        </button>
        <p className="events-count" aria-hidden="true">
          {real + 1} / {count}
        </p>
        <button type="button" onClick={() => go(1)} aria-label="Next photo">
          <Arrow dir="next" />
        </button>
      </div>
      <p className="sr" aria-live="polite">
        {PHOTOS[real].alt}
      </p>
    </div>
  );
}

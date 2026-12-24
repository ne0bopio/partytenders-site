"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { MathUtils, Object3D } from "three";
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
    objectPosition: "68% 8%",
  },
  {
    src: "/media/bartender-pour-1080.jpg",
    alt: "A PartyTenders bartender in a black suit pours a cocktail into a jigger on a white bar, with dried orange slices and cinnamon sticks",
    objectPosition: "50% 16%",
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
    <svg
      viewBox="0 0 32 20"
      width="30"
      height="20"
      fill="none"
      aria-hidden="true"
    >
      <path
        d={
          dir === "prev"
            ? "M29 10H3m8-8-8 8 8 8"
            : "M3 10h26m-8-8 8 8-8 8"
        }
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const titles = ["Under the flowers", "Champagne service", "Behind the bar", "On the patio", "By candlelight", "Garden party"];
const count = PHOTOS.length;
const wrap = (n: number) => ((n % count) + count) % count;
const number = (n: number) => String(n).padStart(2, "0");

export function EventCarousel() {
  const stage = useRef<HTMLDivElement>(null);
  const modal = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const move = useRef<(delta: number) => void>(() => {});
  const current = PHOTOS[index];

  useEffect(() => {
    const root = stage.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const cards = Array.from(root.querySelectorAll<HTMLElement>(".print"));
    const poses = cards.map(() => new Object3D());
    let goal = 0, cursor = 0, frame = 0, last = 0;
    let width = 0, size = 0, drag: { id: number; x: number; y: number; offset: number; axis: "pending" | "horizontal" | "vertical" } | null = null;

    // Three.js computes each print's world matrix. CSS applies perspective to
    // the original photos, keeping them sharp without a second WebGL context.
    function draw() {
      cards.forEach((card, i) => {
        const offset = wrap(i - cursor + count / 2) - count / 2;
        const distance = Math.abs(offset);
        card.hidden = distance >= 1.98;
        if (card.hidden) return;
        const turn = Math.min(1, distance) * Math.sign(offset);
        const pose = poses[i];
        pose.position.set(offset * size * .91, Math.abs(turn) * size * .017, -distance * width * .37);
        pose.rotation.set(0, -turn * .57, turn * .028);
        pose.updateMatrix();
        card.style.transform = "matrix3d(" + pose.matrix.elements.join(",") + ")";
        card.style.zIndex = String(Math.round(100 - distance * 40));
        card.style.opacity = String(Math.max(0, 1 - distance * .46));
      });
    }
    function tick(now: number) {
      const dt = Math.min(.05, (now - last) / 1000);
      last = now;
      cursor = reduced.matches ? goal : MathUtils.damp(cursor, goal, 10, dt);
      if (Math.abs(cursor - goal) < .001) cursor = goal;
      draw();
      frame = cursor === goal ? 0 : requestAnimationFrame(tick);
    }
    function step(delta: number) {
      goal += delta;
      setIndex(wrap(goal));
      if (reduced.matches) {
        cancelAnimationFrame(frame);
        frame = 0;
        cursor = goal;
        draw();
      } else if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    }
    move.current = step;
    const resize = new ResizeObserver(() => {
      width = root.clientWidth;
      size = cards.find(card => !card.hidden)?.offsetWidth || width * .5;
      root.style.perspective = width * 1.45 + "px";
      draw();
    });
    resize.observe(root);
    function start(e: PointerEvent) {
      if (!e.isPrimary || e.button !== 0) return;
      root.setPointerCapture(e.pointerId);
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, offset: 0, axis: "pending" };
      cancelAnimationFrame(frame);
      frame = 0;
    }
    function pan(e: PointerEvent) {
      if (!drag || drag.id !== e.pointerId) return;
      drag.offset = e.clientX - drag.x;
      if (drag.axis === "pending") {
        const dx = Math.abs(drag.offset), dy = Math.abs(e.clientY - drag.y);
        if (Math.max(dx, dy) >= 8) drag.axis = dx > dy ? "horizontal" : "vertical";
      }
      if (!reduced.matches && drag.axis === "horizontal") {
        cursor = goal - MathUtils.clamp(drag.offset / Math.max(1, size * .75), -1, 1);
        draw();
      }
    }
    function end(e: PointerEvent) {
      if (!drag || drag.id !== e.pointerId) return;
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      const axis = drag.axis;
      drag = null;
      if (e.type === "pointercancel" || e.type === "lostpointercapture" || axis === "vertical" || Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 6) return step(0);
      if (Math.abs(dx) > Math.min(50, size * .15)) return step(-Math.sign(dx));
      if (Math.abs(dx) > 6 || Math.abs(dy) > 6) return step(0);
      const x = e.clientX - root.getBoundingClientRect().left - width / 2;
      if (Math.abs(x) > size / 2) return step(Math.sign(x));
      step(0);
      modal.current?.showModal();
    }
    root.addEventListener("pointerdown", start);
    root.addEventListener("pointermove", pan);
    root.addEventListener("pointerup", end);
    root.addEventListener("pointercancel", end);
    root.addEventListener("lostpointercapture", end);
    return () => {
      resize.disconnect();
      cancelAnimationFrame(frame);
      root.removeEventListener("pointerdown", start);
      root.removeEventListener("pointermove", pan);
      root.removeEventListener("pointerup", end);
      root.removeEventListener("pointercancel", end);
      root.removeEventListener("lostpointercapture", end);
    };
  }, []);

  const arrows = (
    <div className="events-arrows">
      <button aria-label="Previous photo" onClick={() => move.current(-1)}><Arrow dir="prev" /></button>
      <button aria-label="Next photo" onClick={() => move.current(1)}><Arrow dir="next" /></button>
    </div>
  );
  return (
    <div className="album" role="region" aria-roledescription="carousel" aria-label="Event photos"
      onKeyDown={e => {
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          move.current(e.key === "ArrowLeft" ? -1 : 1);
        }
      }}>
      <div className="print-stage" ref={stage} aria-hidden="true">
        {PHOTOS.map((photo, i) => (
          <div className="print" key={photo.src} hidden={i > 1 && i !== count - 1}>
            <Photo {...photo} loading="lazy" sizes="(min-width: 768px) 52vw, 74vw" />
          </div>
        ))}
      </div>
      <div className="album-bar album-progress" style={{ "--album-progress": (index + 1) / count } as CSSProperties}>
        <span className="album-count">{number(index + 1)} / {number(count)}</span>
        <button className="album-title" onClick={() => modal.current?.showModal()} aria-label={"Enlarge photo: " + current.alt}>
          {titles[index]} <span aria-hidden="true">↗</span>
        </button>
        {arrows}
      </div>
      <span className="album-live" aria-live="polite" aria-atomic="true">{index + 1} of {count}. {current.alt}</span>
      <dialog className="album-view" ref={modal} aria-label="Full event photo">
        <button className="album-close" aria-label="Close photo" onClick={() => modal.current?.close()}>×</button>
        <div className="album-full"><Photo {...current} objectPosition="center" sizes="100vw" loading="lazy" /></div>
        <div className="album-bar"><span aria-live="polite">{titles[index]}</span>{arrows}</div>
      </dialog>
    </div>
  );
}

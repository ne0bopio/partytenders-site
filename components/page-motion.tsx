"use client";

import { useEffect } from "react";

/** Scroll reveals and a short hero-to-offer handoff. Honors reduced motion. */
export function PageMotion() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const nodes = [...document.querySelectorAll<HTMLElement>("[data-reveal]")];
    const hero = document.querySelector<HTMLElement>(".pt-orbit");

    if (reduce) {
      nodes.forEach((node) => node.classList.add("is-in"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add("is-in");
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -8% 0px" },
    );
    nodes.forEach((node) => observer.observe(node));

    let frame = 0;
    const paint = () => {
      frame = 0;
      const y = window.scrollY;
      if (hero) hero.style.setProperty("--hero-shift", `${Math.min(y, 280) * 0.06}px`);
    };
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(paint);
    };
    paint();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return null;
}

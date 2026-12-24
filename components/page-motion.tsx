"use client";

import { useEffect } from "react";

export function PageMotion() {
  useEffect(() => {
    const items = document.querySelectorAll<HTMLElement>("main .reveal, .foot .foot-reveal");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches || !("IntersectionObserver" in window)) return;

    // Animate only upcoming content. Leave anchor navigation and restored scroll positions intact.
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.remove("is-waiting");
        observer.unobserve(entry.target);
      }
    }, { rootMargin: "0px 0px -24px 0px" });

    const upcoming = Array.from(items).filter(
      (item) => item.getBoundingClientRect().top >= window.innerHeight - 24,
    );
    for (const item of upcoming) {
      item.classList.add("is-waiting");
      observer.observe(item);
    }
    function clear() {
      observer.disconnect();
      items.forEach((item) => item.classList.remove("is-waiting"));
    }
    reduce.addEventListener("change", clear);
    return () => {
      reduce.removeEventListener("change", clear);
      clear();
    };
  }, []);
  return null;
}

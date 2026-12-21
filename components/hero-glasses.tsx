"use client";

import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import { ORBIT_DRINKS } from "@/lib/orbit-drinks";

const HeroOrbit3D = dynamic(
  () => import("@/components/hero-orbit-3d").then((mod) => mod.HeroOrbit3D),
  { ssr: false },
);

function FallbackOrbit() {
  return (
    <ul className="hero-orbit-spin" aria-label="Drinks PartyTenders serves">
      {ORBIT_DRINKS.map((drink, index) => (
        <li key={drink.id} style={{ ["--i" as string]: index }}>
          <div className="hero-glass-upright">
            <button type="button" className="hero-glass">
              <span className="hero-glass-fallback" aria-hidden="true" />
              <span>{drink.label}</span>
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function HeroGlasses() {
  const [fallback, setFallback] = useState(false);
  const onFallback = useCallback(() => setFallback(true), []);

  if (fallback) return <FallbackOrbit />;

  return (
    <>
      <HeroOrbit3D onFallback={onFallback} />
      <ul className="sr" aria-label="Drinks PartyTenders serves">
        {ORBIT_DRINKS.map((drink) => (
          <li key={drink.id}>{drink.label}</li>
        ))}
      </ul>
    </>
  );
}

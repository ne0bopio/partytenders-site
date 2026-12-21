"use client";

import { useState } from "react";
import { LineIcon, ServiceThreshold } from "@/components/hero-orbit-3d";
import { Photo } from "@/components/photo";

const PILLARS = [
  {
    id: "insured",
    title: "Fully Insured",
    icon: "shield",
    stills: ["wait"],
  },
  {
    id: "bartenders",
    title: "Bartenders",
    icon: "coupe",
    stills: ["pour", "serve"],
  },
  {
    id: "wait",
    title: "Wait Staff",
    icon: "cloche",
    stills: ["wait"],
  },
] as const;

const STILLS = [
  {
    id: "pour",
    src: "/fotos/service-bartender-pour.webp",
    alt: "A PartyTenders bartender in a black suit pouring a cocktail at a white floral bar",
    caption: "Signature pour",
    shape: "portrait",
    objectPosition: "50% 18%",
    sizes: "(min-width: 860px) 380px, 88vw",
  },
  {
    id: "serve",
    src: "/fotos/service-cocktail-serve.webp",
    alt: "A bartender in a burgundy shirt handing a garnished cocktail to a smiling guest",
    caption: "Guest service",
    shape: "landscape",
    objectPosition: "50% 20%",
    sizes: "(min-width: 860px) 640px, 88vw",
  },
  {
    id: "wait",
    src: "/fotos/service-waitstaff-floral.webp",
    alt: "A hostess in a black blazer presenting a floral buffet in a bright townhouse",
    caption: "Wait staff & table styling",
    shape: "landscape",
    objectPosition: "46% 18%",
    sizes: "(min-width: 860px) 640px, 88vw",
  },
  {
    id: "night",
    src: "/fotos/service-bar-night.webp",
    alt: "An evening PartyTenders bar with a flower-shelf backdrop and city lights beyond the window",
    caption: "Evening bar · NY · NJ · FL",
    shape: "portrait",
    objectPosition: "50% 22%",
    sizes: "(min-width: 860px) 380px, 88vw",
  },
] as const;

export function OfferSection() {
  const [active, setActive] = useState<(typeof PILLARS)[number]["id"]>("bartenders");
  const current = PILLARS.find((pillar) => pillar.id === active) ?? PILLARS[1];

  return (
    <ServiceThreshold>
      <div className="pt-service-motif" aria-hidden="true">
        <svg viewBox="0 0 240 160" fill="none">
          <path d="M28 28h184L120 108z" />
          <path d="M120 108v28" />
          <path d="M86 136h68" />
          <path d="M52 52h136" />
          <path d="M168 52l28-28" />
        </svg>
      </div>
      <div className="pt-service-rule" aria-hidden="true">
        <i />
      </div>
      <ul className="pt-pillars">
        {PILLARS.map((pillar) => (
          <li key={pillar.id}>
            <button
              type="button"
              className={pillar.id === active ? "pt-pillar is-active" : "pt-pillar"}
              aria-pressed={pillar.id === active}
              onMouseEnter={() => setActive(pillar.id)}
              onFocus={() => setActive(pillar.id)}
              onClick={() => setActive(pillar.id)}
            >
              <LineIcon icon={pillar.icon} />
              {pillar.title}
            </button>
          </li>
        ))}
      </ul>
      <div className="pt-gallery">
        {STILLS.map((still) => {
          const lit = current.stills.some((id) => id === still.id);
          return (
            <figure
              key={still.id}
              className={`pt-still pt-still-${still.shape} pt-still-${still.id}${lit ? " is-lit" : ""}`}
            >
              <div className="pt-still-frame">
                <Photo
                  src={still.src}
                  alt={still.alt}
                  objectPosition={still.objectPosition}
                  sizes={still.sizes}
                  loading="lazy"
                />
              </div>
              <figcaption>{still.caption}</figcaption>
            </figure>
          );
        })}
      </div>
    </ServiceThreshold>
  );
}

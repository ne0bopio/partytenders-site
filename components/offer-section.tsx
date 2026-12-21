"use client";

import { useState } from "react";
import { LineIcon, ServiceThreshold } from "@/components/hero-orbit-3d";
import { Photo } from "@/components/photo";

const PILLARS = [
  {
    id: "insured",
    title: "Fully Insured",
    icon: "shield",
    photo: {
      src: "/fotos/venue-flores.jpg",
      alt: "Wine on ice at a ballroom wedding under a ceiling of flowers",
      objectPosition: "50% 58%",
    },
  },
  {
    id: "bartenders",
    title: "Bartenders",
    icon: "coupe",
    photo: {
      src: "/fotos/pour.jpg",
      alt: "A bartender pouring champagne before a reception",
      objectPosition: "68% 42%",
    },
  },
  {
    id: "wait",
    title: "Wait Staff",
    icon: "cloche",
    photo: {
      src: "/fotos/fiesta-bar.jpg",
      alt: "A bartender beside a PartyTenders bar set for a backyard party",
      objectPosition: "58% 40%",
    },
  },
] as const;

export function OfferSection() {
  const [active, setActive] = useState<(typeof PILLARS)[number]["id"]>("bartenders");
  const current = PILLARS.find((pillar) => pillar.id === active) ?? PILLARS[1];

  return (
    <ServiceThreshold>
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
      <figure className="offer-main frame">
        <Photo
          src={current.photo.src}
          alt={current.photo.alt}
          objectPosition={current.photo.objectPosition}
          sizes="(min-width: 860px) 720px, 88vw"
          loading="lazy"
        />
      </figure>
    </ServiceThreshold>
  );
}

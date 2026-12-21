"use client";

import { useState } from "react";
import { Photo } from "@/components/photo";

const PILLARS = [
  {
    id: "insured",
    title: "Fully Insured",
    line: "Coverage for every event",
    photo: {
      src: "/fotos/venue-flores.jpg",
      alt: "Wine on ice at a ballroom wedding under a ceiling of flowers",
      objectPosition: "50% 58%",
    },
  },
  {
    id: "bartenders",
    title: "Bartenders",
    line: "Service behind the bar",
    photo: {
      src: "/fotos/pour.jpg",
      alt: "A bartender pouring champagne before a reception",
      objectPosition: "68% 42%",
    },
  },
  {
    id: "wait",
    title: "Wait Staff",
    line: "Service on the floor",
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
    <section className="offer w-cream" id="offer" data-world="cream" aria-labelledby="offer-title">
      <div className="offer-copy">
        <p className="by" id="offer-title">
          The service
        </p>
        <ul className="offer-list">
          {PILLARS.map((pillar) => (
            <li key={pillar.id}>
              <button
                type="button"
                className={pillar.id === active ? "offer-pillar is-active" : "offer-pillar"}
                aria-pressed={pillar.id === active}
                onMouseEnter={() => setActive(pillar.id)}
                onFocus={() => setActive(pillar.id)}
                onClick={() => setActive(pillar.id)}
              >
                <span className="offer-title">{pillar.title}</span>
                <span className="offer-line">{pillar.line}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="offer-gallery">
        <figure className="offer-main frame">
          <Photo
            src={current.photo.src}
            alt={current.photo.alt}
            objectPosition={current.photo.objectPosition}
            sizes="(min-width: 860px) 520px, 92vw"
            loading="lazy"
          />
        </figure>
        <figure className="offer-still frame">
          <Photo
            src="/hero/still-720.webp"
            alt="Espresso martini with a tan crema and three coffee beans"
            objectPosition="50% 50%"
            sizes="(min-width: 860px) 180px, 40vw"
            loading="lazy"
          />
        </figure>
      </div>
    </section>
  );
}

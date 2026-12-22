"use client";

import { useState } from "react";
import {
  LineIcon,
  ServiceThreshold,
} from "@/components/hero-orbit-3d";
import { Photo } from "@/components/photo";

const PORTRAIT_SIZES = [
  "(min-width: 1296px) 282px",
  "(min-width: 1024px) calc(25vw - 42px)",
  "(min-width: 768px) calc(25vw - 31px)",
  "(min-width: 340px) 300px",
  "calc(100vw - 40px)",
].join(", ");

const LANDSCAPE_SIZES = [
  "(min-width: 1296px) 894px",
  "(min-width: 1024px) calc(75vw - 78px)",
  "(min-width: 768px) calc(75vw - 53px)",
  "calc(100vw - 40px)",
].join(", ");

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
    sizes: PORTRAIT_SIZES,
  },
  {
    id: "serve",
    src: "/fotos/service-cocktail-serve.webp",
    alt: "A bartender in a burgundy shirt handing a garnished cocktail to a smiling guest",
    caption: "Guest service",
    shape: "landscape",
    objectPosition: "50% 20%",
    sizes: LANDSCAPE_SIZES,
  },
  {
    id: "wait",
    src: "/fotos/service-waitstaff-floral.webp",
    alt: "A hostess in a black blazer presenting a floral buffet in a bright townhouse",
    caption: "Wait staff & table styling",
    shape: "landscape",
    objectPosition: "46% 18%",
    sizes: LANDSCAPE_SIZES,
  },
  {
    id: "night",
    src: "/fotos/service-bar-night.webp",
    alt: "An evening PartyTenders bar with a flower-shelf backdrop and city lights beyond the window",
    caption: "Evening bar · NY · NJ · FL",
    shape: "portrait",
    objectPosition: "50% 22%",
    sizes: PORTRAIT_SIZES,
  },
] as const;

type PillarId = (typeof PILLARS)[number]["id"];

export function OfferSection() {
  const [active, setActive] = useState<PillarId>("bartenders");

  const current =
    PILLARS.find((pillar) => pillar.id === active) ?? PILLARS[1];

  return (
    <ServiceThreshold>
      <div className="pt-service-inner">
        <div className="pt-service-rule" aria-hidden="true">
          <i />
        </div>

        <ul className="pt-pillars" aria-label="Our service">
          {PILLARS.map((pillar) => {
            const selected = pillar.id === active;

            return (
              <li key={pillar.id}>
                <button
                  type="button"
                  className={
                    selected
                      ? "pt-pillar is-active"
                      : "pt-pillar"
                  }
                  aria-pressed={selected}
                  aria-controls="service-gallery"
                  onMouseEnter={() => setActive(pillar.id)}
                  onFocus={() => setActive(pillar.id)}
                  onClick={() => setActive(pillar.id)}
                >
                  <LineIcon icon={pillar.icon} />
                  <span>{pillar.title}</span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="pt-gallery" id="service-gallery">
          {STILLS.map((still) => {
            const lit = current.stills.some(
              (id) => id === still.id,
            );

            return (
              <figure
                key={still.id}
                className={[
                  "pt-still",
                  `pt-still-${still.shape}`,
                  `pt-still-${still.id}`,
                  lit ? "is-lit" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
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

                <figcaption>
                  <span>{still.caption}</span>
                </figcaption>
              </figure>
            );
          })}
        </div>
        <div className="beverages">
          <div className="beverages-photo">
            <Photo
              src="/fotos/beverage-packages.webp"
              objectPosition="50% 50%"
              alt="Four red, pink and citrus cocktails lined up on a bar"
              sizes="(min-width: 1296px) 680px, (min-width: 768px) 54vw, 100vw"
              loading="lazy"
            />
          </div>
          <div className="beverages-copy">
            <h2>Beverage Packages</h2>
            <p>
              Tell us what you’d like to serve. We can put together a custom
              package with mixers, fresh juices, house-made syrups, garnishes,
              sodas, water, cups and cocktail napkins.
            </p>
            <div className="links"><a href="#book">Request a quote</a></div>
          </div>
        </div>
      </div>
    </ServiceThreshold>
  );
}

"use client";

import { useState } from "react";
import {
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
    description: "PartyTenders is fully insured for bar and wait staff service.",
    stills: ["wait"],
  },
  {
    id: "bartenders",
    title: "Bartenders",
    icon: "coupe",
    description: "From the first pour to last call, our bartenders mix cocktails and mocktails for your guests.",
    stills: ["pour", "serve"],
  },
  {
    id: "wait",
    title: "Wait Staff",
    icon: "cloche",
    description: "Our wait staff passes hors d’oeuvres, serves dinner and clears the tables between courses.",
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

function ServiceArt({ icon }: { icon: (typeof PILLARS)[number]["icon"] }) {
  return (
    <svg className="service-art" aria-hidden="true" viewBox="0 0 96 88"
      fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">
      {icon === "shield" ? (
        <>
          <path d="M48 8Q61 17 73 18V40Q73 63 48 77Q23 63 23 40V18Q35 17 48 8Z" />
          <path className="engraving" d="M48 14Q57 20 68 22V40Q68 59 48 71Q28 59 28 40V22Q39 20 48 14Z" />
          <path className="signature" d="M36 41L44 49L61 31" strokeWidth="2.7" />
          <path d="M26 68Q10 58 10 36M70 68Q86 58 86 36" />
          <path className="engraving" d="M12 49Q3 45 5 38Q11 40 12 49ZM17 59Q8 59 6 52Q13 52 17 59ZM84 49Q93 45 91 38Q85 40 84 49ZM79 59Q88 59 90 52Q83 52 79 59Z" />
        </>
      ) : icon === "coupe" ? (
        <>
          <ellipse cx="45" cy="26" rx="33" ry="5" />
          <path d="M12 26C15 48 38 44 43 52L43 69Q43 73 30 75Q25 78 45 78Q65 78 60 75Q47 73 47 69V52C52 44 75 48 78 26" />
          <path className="engraving" d="M19 33Q22 39 36 42M26 34Q30 39 39 42M34 35L42 43M45 35V43M56 35L48 43M64 34Q60 39 51 42M71 33Q68 39 54 42" />
          <g className="signature">
            <path d="M38 36L77 8M71 9L76 4L81 7L78 12Z" />
            <ellipse cx="56" cy="23" rx="7" ry="4.5" transform="rotate(-34 56 23)" fill="var(--blush)" />
            <path d="M59 20L60 22M24 5Q24 13 17 14Q24 15 24 22Q25 15 31 14Q25 13 24 5Z" />
          </g>
        </>
      ) : (
        <>
          <path d="M13 50Q15 20 48 19Q81 20 83 50ZM7 54H89L80 60H16ZM45 19L43 14Q43 10 48 10Q53 10 53 14L51 19" />
          <path className="engraving" d="M19 45Q22 30 36 26M25 45Q26 38 32 33M68 30Q75 36 76 45M17 46H79" />
          <path className="signature" d="M14 67L22 62L32 78L24 83ZM25 66L35 60M31 75L37 72H55Q61 72 68 67L77 60M37 65H51Q55 65 55 60M67 7Q68 15 74 16Q68 17 67 24Q66 17 60 16Q66 15 67 7Z" />
        </>
      )}
    </svg>
  );
}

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
              <li className="reveal" key={pillar.id}>
                <button
                  type="button"
                  className={
                    selected
                      ? "pt-pillar is-active"
                      : "pt-pillar"
                  }
                  aria-pressed={selected}
                  aria-controls="service-description service-gallery"
                  onMouseEnter={() => setActive(pillar.id)}
                  onFocus={() => setActive(pillar.id)}
                  onClick={() => setActive(pillar.id)}
                >
                  <ServiceArt icon={pillar.icon} />
                  <span>{pillar.title}</span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="service-description reveal" id="service-description" aria-live="polite">
          <p key={current.id}>{current.description}</p>
        </div>

        <div className="pt-gallery" id="service-gallery">
          {STILLS.map((still) => {
            const lit = current.stills.some(
              (id) => id === still.id,
            );

            return (
              <figure
                key={still.id}
                className={[
                  "pt-still", "reveal",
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
          <div className="beverages-photo reveal">
            <Photo
              src="/fotos/beverage-packages.webp"
              objectPosition="50% 50%"
              alt="Four red, pink and citrus cocktails lined up on a bar"
              sizes="(min-width: 1296px) 680px, (min-width: 768px) 54vw, 100vw"
              loading="lazy"
            />
          </div>
          <div className="beverages-copy">
            <h2 className="reveal">Beverage Packages</h2>
            <p className="reveal">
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

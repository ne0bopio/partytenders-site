import { ServiceThreshold } from "@/components/hero-orbit-3d";
import { Photo } from "@/components/photo";

const SERVICES = [
  {
    id: "bar",
    title: "Bartenders",
    description: "Cocktails & mocktails, served with care.",
    src: "/fotos/service-cocktail-serve.webp",
    alt: "A bartender handing a garnished cocktail to a smiling guest",
    position: "50% 20%",
  },
  {
    id: "floor",
    title: "Wait staff",
    description: "From hors d’oeuvres to dinner service.",
    src: "/fotos/service-waitstaff-floral.webp",
    alt: "A member of the wait staff presenting a floral buffet",
    position: "46% 18%",
  },
  {
    id: "team",
    title: "One dedicated team",
    description: "Day-of coordination, from setup through the last guest.",
    src: "/fotos/partytenders-team-outdoors.webp",
    alt: "The PartyTenders team together in black event-staff attire at an outdoor venue",
    position: "50% 40%",
  },
] as const;

export function OfferSection() {
  return (
    <ServiceThreshold>
      <div className="pt-service-inner service-story">
        <p className="service-intro reveal">
          A seamless event, from the first pour to the final toast.
        </p>
        <p className="service-insured reveal"><span aria-hidden="true">✧</span> Fully insured · NJ · NY · FL</p>
        <div className="service-story-grid" aria-label="Our services">
          {SERVICES.map((service, index) => (
            <figure className={`service-story-card service-story-${service.id} reveal`} key={service.id}
              style={{ ["--d" as string]: `${index * .045}s` }}>
              <div className="service-story-image">
                <Photo
                  src={service.src}
                  alt={service.alt}
                  objectPosition={service.position}
                  sizes={service.id === "team"
                    ? "(min-width: 768px) 34vw, 90vw"
                    : "(min-width: 768px) 34vw, 45vw"}
                  loading="lazy"
                />
                <span aria-hidden="true" className="service-story-index">0{index + 1}</span>
              </div>
              <figcaption>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
              </figcaption>
            </figure>
          ))}
        </div>
        <div className="service-beverage reveal">
          <div className="service-beverage-photo">
            <Photo
              src="/fotos/beverage-packages.webp"
              alt="Four red, pink and citrus cocktails lined up on a bar"
              objectPosition="50% 50%"
              sizes="(min-width: 768px) 300px, 34vw"
              loading="lazy"
            />
          </div>
          <div>
            <h3>Beverage packages</h3>
            <p>Custom mixers, juices, syrups, garnishes &amp; bar essentials.</p>
          </div>
        </div>
        <div className="service-story-action reveal">
          <a href="#book">Request a quote <span aria-hidden="true">↗</span></a>
        </div>
      </div>
    </ServiceThreshold>
  );
}

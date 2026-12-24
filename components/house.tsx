import { Laurels } from "@/components/laurels";
import { Photo } from "@/components/photo";

const VENUES = [
  "Gotham Hall",
  "Sailors' Snug Harbor",
  "The Ryland Inn",
  "Stone House",
  "Natirar",
] as const;

export function House() {
  return (
    <section className="house w-night" id="about" data-world="night" data-reveal>
      <p className="by reveal" style={{ ["--d" as string]: "0s" }}>
        About PartyTenders
      </p>
      <h2 className="house-h reveal" style={{ ["--d" as string]: "0.06s" }}>
        A full-service event team
      </h2>
      <p className="house-sub reveal" style={{ ["--d" as string]: "0.12s" }}>
        PartyTenders is a fully insured hospitality and event staffing company.
        We provide bartenders, wait staff, and a day-of coordinator for events
        in New Jersey, New York, and South Florida.
      </p>

      <figure className="house-team reveal">
        <div className="house-team-frame">
          <Photo
            src="/fotos/partytenders-team-outdoors.webp"
            alt="The PartyTenders team standing together in black event-staff attire at an outdoor venue"
            objectPosition="50% 38%"
            sizes="(min-width: 1100px) 900px, 90vw"
            loading="lazy"
          />
        </div>
        <figcaption>Meet the team behind the party</figcaption>
      </figure>

      <div className="house-proof" id="proof">
        <div className="reveal" style={{ ["--d" as string]: "0.16s" }}>
          <Laurels />
        </div>
        <p className="proof-k reveal" style={{ ["--d" as string]: "0.2s" }}>
          Best of The Bash, four times
        </p>
        <p className="venues-k reveal" style={{ ["--d" as string]: "0.24s" }}>
          Where PartyTenders has worked
        </p>
        <ul className="venues">
          {VENUES.map((venue, index) => (
            <li className="reveal" key={venue} style={{ ["--d" as string]: `${0.26 + index * 0.04}s` }}>
              {venue}
            </li>
          ))}
        </ul>
      </div>

      <div className="house-founder">
        <figure className="house-founder-photo reveal-mask reveal" style={{ ["--d" as string]: "0.08s" }}>
          <div className="house-founder-photo-inner">
            <Photo
              src="/fotos/danielle.jpg"
              alt="Danielle Belletiere, Founder and CEO of PartyTenders"
              objectPosition="50% 18%"
              sizes="(min-width: 860px) 240px, 68vw"
              loading="lazy"
            />
          </div>
        </figure>
        <div className="house-founder-copy">
          <p className="by reveal" style={{ ["--d" as string]: "0.1s" }}>
            Founder &amp; CEO
          </p>
          <h3 className="house-founder-name reveal" style={{ ["--d" as string]: "0.14s" }}>
            Danielle Belletiere
          </h3>
          <p className="house-sub reveal" style={{ ["--d" as string]: "0.18s" }}>
            Danielle founded PartyTenders and leads the company as Founder &amp;
            CEO. She built the team that staffs the bar, the floor, and the day
            of the event.
          </p>
        </div>
      </div>
    </section>
  );
}

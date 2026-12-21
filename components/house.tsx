import { Laurels } from "@/components/laurels";

const VENUES = [
  "Gotham Hall",
  "Sailors' Snug Harbor",
  "The Ryland Inn",
  "Stone House",
  "Natirar",
] as const;

export function House() {
  return (
    <section className="house w-night" id="about" data-world="night">
      <p className="by">About PartyTenders</p>
      <h2 className="house-h">A full-service event team</h2>
      <p className="house-sub">
        PartyTenders is a fully insured hospitality and event staffing company.
        Our team sends bartenders, wait staff, and day coordinators to events
        in New Jersey, New York, and South Florida.
      </p>

      <div className="house-proof" id="proof">
        <Laurels />
        <p className="proof-k">Best of The Bash, four times</p>
        <p className="venues-k">Where PartyTenders has worked</p>
        <ul className="venues">
          {VENUES.map((venue) => (
            <li key={venue}>{venue}</li>
          ))}
        </ul>
      </div>

      <div className="house-founder">
        <p className="by">Founder &amp; CEO</p>
        <h3 className="house-founder-name">Danielle Belletiere</h3>
        <p className="house-sub">
          Danielle founded PartyTenders and leads the company as Founder &amp;
          CEO. She built the team that staffs the bar, the floor, and the day
          of the event.
        </p>
      </div>
    </section>
  );
}

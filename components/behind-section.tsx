import { BarFilm } from "@/components/bar-film";

export function BehindSection() {
  return (
    <section className="behind w-night" id="behind" data-world="night" aria-labelledby="behind-title">
      <div className="behind-copy">
        <p className="by">Behind the bar</p>
        <h2 id="behind-title" className="behind-h">
          Hands on the pour
        </h2>
        <p className="behind-lead">
          The measured pour, the shake, the finish. This is the work the bar
          team does at the party, in front of the guests.
        </p>
      </div>
      <BarFilm />
    </section>
  );
}

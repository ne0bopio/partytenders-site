import { EventCarousel } from "@/components/event-carousel";

export function EventsSection() {
  return (
    <section className="events w-night" id="events" data-world="night"
      data-reveal aria-labelledby="events-title">
      <div className="events-inner">
        <div className="events-heading">
          <h2 className="events-h" id="events-title">
            <span className="events-kicker reveal">PartyTenders</span>{" "}
            <span className="events-title reveal">Events</span>
          </h2>
          <div className="events-rule reveal" aria-hidden="true"><i /></div>
        </div>
        <div className="events-portfolio">
          <div className="events-feature reveal">
            <EventCarousel />
          </div>
        </div>
      </div>
    </section>
  );
}

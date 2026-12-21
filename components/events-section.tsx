import { BarFilm } from "@/components/bar-film";
import { EventCarousel } from "@/components/event-carousel";
import { NeedLink } from "@/components/need-link";

function ActionArrow() {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 12h17m-7-7 7 7-7 7" />
    </svg>
  );
}

export function EventsSection() {
  return (
    <section
      className="events w-night"
      id="events"
      data-world="night"
      data-reveal
      aria-labelledby="events-title"
    >
      <div className="events-inner">
        <div className="events-heading reveal">
          <h2 className="events-h" id="events-title">
            <span className="events-kicker">
              PartyTenders
            </span>
            Events
          </h2>

          <div className="events-rule" aria-hidden="true">
            <i />
          </div>
        </div>

        <div className="events-portfolio">
          <div
            className="events-feature reveal"
            style={{ ["--d" as string]: "0.08s" }}
          >
            <EventCarousel />
          </div>

          <div
            className="events-story reveal"
            style={{ ["--d" as string]: "0.14s" }}
          >
            <BarFilm />

            <div className="events-copy">
              <h3 className="events-story-title">
                Behind the bar
              </h3>

              <p className="events-description">
                Our team pours, serves, and runs the bar at the
                event. Add a custom package with fresh juice,
                homemade syrups, garnish, ice and cups, or rent
                a portable bar.
              </p>

              <div className="events-actions">
                <NeedLink href="#book" need="Bartenders">
                  <span>Ask about bartenders</span>
                  <ActionArrow />
                </NeedLink>

                <NeedLink href="#book" need="Custom package">
                  <span>Ask about a custom package</span>
                  <ActionArrow />
                </NeedLink>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

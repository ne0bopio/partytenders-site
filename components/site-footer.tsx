import Image from "next/image";
import { BRAND_LOGO_ON_DARK } from "@/lib/brand";
import {
  FACEBOOK_URL,
  INSTAGRAM_URL,
  PHONE_DISPLAY,
  PHONE_E164,
} from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="foot w-bar" data-world="bar">
      <div className="foot-inner">
        <div className="foot-grid">
          <div className="foot-identity">
            <p className="foot-mark">
              <Image
                src={BRAND_LOGO_ON_DARK}
                alt="PartyTenders"
                width={280}
                height={38}
                unoptimized
              />
            </p>

            <p className="foot-legal-name">
              PartyTenders LLC
            </p>
          </div>

          <ul
            className="foot-regions"
            aria-label="Service regions"
          >
            <li>New Jersey</li>
            <li>New York</li>
            <li>South Florida</li>
          </ul>

          <div className="foot-contact">
            <a
              className="foot-phone"
              href={`tel:${PHONE_E164}`}
            >
              {PHONE_DISPLAY}
            </a>

            <div className="foot-social">
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                Instagram
              </a>

              <a
                href={FACEBOOK_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                Facebook
              </a>
            </div>
          </div>
        </div>

        <p className="foot-sm">
          © 2026 PartyTenders LLC
        </p>
      </div>
    </footer>
  );
}

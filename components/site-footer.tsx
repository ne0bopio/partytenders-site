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
    <footer className="foot w-bar wine-frame" data-world="bar">
      <span className="wine-diamond wine-diamond-top" aria-hidden="true" />
      <span className="wine-diamond wine-diamond-bottom" aria-hidden="true" />
      <p className="foot-mark">
        <Image
          src={BRAND_LOGO_ON_DARK}
          alt="PartyTenders"
          width={280}
          height={38}
          unoptimized
        />
      </p>
      <p className="foot-legal-name">PartyTenders LLC</p>
      <p>New Jersey · New York · South Florida</p>
      <p>
        <a href={`tel:${PHONE_E164}`}>{PHONE_DISPLAY}</a>
      </p>
      <p>
        <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
          Instagram
        </a>
        {" · "}
        <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer">
          Facebook
        </a>
      </p>
      <p className="foot-sm">© 2026 PartyTenders LLC</p>
    </footer>
  );
}

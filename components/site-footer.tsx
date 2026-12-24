import Image from "next/image";
import Link from "next/link";
import { BRAND_LOGO_ON_DARK } from "@/lib/brand";
import {
  FACEBOOK_URL,
  INSTAGRAM_URL,
  PHONE_DISPLAY,
  PHONE_E164,
} from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="foot w-night" data-world="night">
      <div className="foot-inner">
        <div className="last-call">
          <svg className="foot-reveal foot-art" viewBox="0 0 140 130" width="116" fill="none" stroke="currentColor" aria-hidden="true">
            <ellipse pathLength={1} cx="70" cy="44" rx="56" ry="10" />
            <path pathLength={1} d="M14 44 Q23 76 70 77 Q117 76 126 44 M70 77V113 M70 82Q70 111 51 113 M70 82Q70 111 89 113" />
            <ellipse pathLength={1} cx="70" cy="114" rx="24" ry="3.5" />
            <path pathLength={1} d="M21 57Q70 71 119 57 M29 65Q70 75 111 65 M80 52L111 8" />
            <circle cx="96" cy="29" r="8" fill="var(--wine)" />
            <path pathLength={1} d="M38 6Q38 19 28 19Q38 19 38 32Q38 19 48 19Q38 19 38 6Z" fill="currentColor" />
            <circle cx="58" cy="27" r="2" /><circle cx="66" cy="14" r="3" />
          </svg>
          <h2 className="foot-reveal">Your party, <em>we tend.</em></h2>
          <Link className="foot-invite foot-reveal" href="/#book">Request a quote <span aria-hidden="true">↗</span></Link>
        </div>
        <div className="foot-grid foot-reveal">
          <div><h3>Serving</h3><p>New Jersey · New York · South Florida</p></div>
          <div><h3>Call us</h3><a href={`tel:${PHONE_E164}`}>{PHONE_DISPLAY}</a></div>
          <nav aria-label="Social media"><h3>Follow us</h3>
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">Instagram ↗</a>
            <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer">Facebook ↗</a>
          </nav>
        </div>
        <Image className="foot-mark foot-reveal" src={BRAND_LOGO_ON_DARK} alt="PartyTenders" width={950} height={128} unoptimized />
        <div className="foot-end foot-reveal"><small>© 2026 PartyTenders LLC</small><a href="#top">Back to top ↑</a></div>
      </div>
    </footer>
  );
}

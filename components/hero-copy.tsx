import Image from "next/image";
import { BRAND_LOGO_ON_LIGHT } from "@/lib/brand";

function Diamond() {
  return <span className="diamond" aria-hidden="true" />;
}

export function HeroLockup() {
  return (
    <div className="lockup">
      <p className="lk-top">
        New Jersey
        <Diamond />
        New York
        <Diamond />
        South Florida
      </p>
      <p className="lk-role">Day Coordinator</p>
      <h1 className="hero-logo-heading">
        <span className="hero-logo-frame">
          <Image
            src={BRAND_LOGO_ON_LIGHT}
            alt="PartyTenders. Your party, we tend."
            fill
            priority
            unoptimized
            sizes="(min-width: 1024px) 420px, 330px"
            className="hero-logo"
          />
        </span>
      </h1>
    </div>
  );
}

export function HeroActions() {
  return (
    <div className="hero-actions">
      <a className="btn btn-primary" href="#book">
        Plan your party
      </a>
    </div>
  );
}

import Image from "next/image";
import { BRAND_LOGO_ON_LIGHT } from "@/lib/brand";

function Diamond() {
  return <span className="diamond" aria-hidden="true" />;
}

export function HeroLockup() {
  return (
    <>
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
      <p className="hero-services">
        Bartenders
        <Diamond />
        Wait staff
        <Diamond />
        Catering
      </p>
    </>
  );
}

export function HeroActions() {
  return (
    <div className="hero-actions">
      <a className="btn btn-primary" href="#quote">
        Plan your party
      </a>
      <p className="hero-creds">
        <span>Best of The Bash 4×</span>
        <Diamond />
        <span>Fully Insured</span>
      </p>
    </div>
  );
}

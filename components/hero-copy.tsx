import Image from "next/image";
import { BRAND_LOGO_ON_LIGHT } from "@/lib/brand";
import { HeroGlasses } from "@/components/hero-glasses";

function Diamond() {
  return <span className="diamond" aria-hidden="true" />;
}

export function HeroLockup() {
  return (
    <>
      <p className="lk-top">
        New Jersey
        <Diamond />
        New York
        <Diamond />
        South Florida
      </p>
      <p className="lk-role">Day Coordinator</p>
      <div className="hero-orbit lockup">
        <span className="hero-orbit-track" aria-hidden="true" />
        <h1 className="hero-logo-heading">
          <span className="hero-logo-frame">
            <Image
              src={BRAND_LOGO_ON_LIGHT}
              alt="PartyTenders"
              fill
              priority
              unoptimized
              sizes="(min-width: 1024px) 420px, 280px"
              className="hero-logo"
            />
          </span>
        </h1>
        <HeroGlasses />
      </div>
    </>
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

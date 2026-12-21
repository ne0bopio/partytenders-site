import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { BRAND_MARK } from "@/lib/brand";
import { HUB_LINKS, type HubIcon, type HubLink } from "@/lib/links";

const GLYPHS: Record<HubIcon, ReactNode> = {
  site: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3.5" y="4.5" width="17" height="15" rx="1.2" />
      <path d="M3.5 8.5h17" />
      <path d="M8 8.5V19.5" />
    </svg>
  ),
  phone: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M8 3.8h2.8l1.1 3.1-1.9 1.1a12 12 0 0 0 5.9 5.9l1.1-1.9 3.1 1.1V16a2 2 0 0 1-2.2 2A13.2 13.2 0 0 1 6 6a2 2 0 0 1 2-2.2z" />
    </svg>
  ),
  instagram: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="4" y="4" width="16" height="16" rx="4" />
      <circle cx="12" cy="12" r="3.25" />
      <circle cx="16.8" cy="7.2" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  ),
  facebook: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        stroke="none"
        d="M14.2 20v-6.2h2l.4-2.5h-2.4V9.7c0-.7.2-1.2 1.3-1.2h1.4V6.2c-.2 0-1.1-.1-2-.1-2 0-3.4 1.2-3.4 3.4v1.8H9.2v2.5h2.3V20h2.7z"
      />
    </svg>
  ),
  glass: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 5.2h12L12 12.4 6 5.2z" />
      <path d="M12 12.4v5" />
      <path d="M8.8 17.4h6.4" />
    </svg>
  ),
};

function Diamond() {
  return <span className="diamond" aria-hidden="true" />;
}

/** Break a long handle after an underscore instead of mid-word. */
function HubDetail({ text }: { text: string }) {
  const bits = text.split("_");
  if (bits.length === 1) return text;
  return bits.map((bit, index) => (
    <span key={`${bit}-${index}`}>
      {bit}
      {index < bits.length - 1 ? (
        <>
          _<wbr />
        </>
      ) : null}
    </span>
  ));
}

function HubRow({ link }: { link: HubLink }) {
  const className = link.featured ? "hub-link is-featured" : "hub-link";
  const inner = (
    <>
      <span className="hub-icon">{GLYPHS[link.icon]}</span>
      <span className="hub-copy">
        <span className="hub-label">{link.label}</span>
        <span className="hub-detail">
          <HubDetail text={link.detail} />
        </span>
        {link.external ? (
          <span className="hub-sr">Opens in a new tab.</span>
        ) : null}
      </span>
      <span className="hub-arrow" aria-hidden="true">
        <svg viewBox="0 0 24 24">
          <path d="M4.5 12h14" />
          <path d="M13 6.5 18.5 12 13 17.5" />
        </svg>
      </span>
    </>
  );

  if (link.external) {
    return (
      <a
        className={className}
        href={link.href}
        target="_blank"
        rel="noopener noreferrer"
      >
        {inner}
      </a>
    );
  }

  if (link.href.startsWith("/")) {
    return (
      <Link className={className} href={link.href}>
        {inner}
      </Link>
    );
  }

  return (
    <a className={className} href={link.href}>
      {inner}
    </a>
  );
}

export function LinksHub() {
  return (
    <main className="hub">
      <p className="hub-area">
        New Jersey
        <Diamond />
        New York
        <Diamond />
        South Florida
      </p>
      <article className="hub-card">
        <div className="hub-seal">
          <Image
            src={BRAND_MARK}
            alt=""
            width={200}
            height={268}
            priority
            unoptimized
          />
        </div>
        <h1 className="hub-title">PartyTenders</h1>
        <div className="hub-rule" aria-hidden="true">
          <span />
          <i />
          <span />
        </div>
        <p className="hub-tag">Your party, we tend.</p>
        <p className="hub-summary">
          Bartenders, wait staff and catering for parties in New Jersey, New
          York and South Florida.
        </p>
        <nav className="hub-list" aria-label="PartyTenders">
          {HUB_LINKS.map((link) => (
            <HubRow key={link.href} link={link} />
          ))}
        </nav>
      </article>
      <p className="hub-legal">© 2026 PartyTenders LLC</p>
    </main>
  );
}

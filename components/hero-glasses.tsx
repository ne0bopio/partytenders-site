const GLASSES = [
  { id: "champagne", label: "Champagne" },
  { id: "martinis", label: "Martinis" },
  { id: "craft", label: "Craft Cocktails" },
  { id: "wine", label: "Wine" },
  { id: "signature", label: "Signature Drinks" },
  { id: "beer", label: "Beer & Bar" },
] as const;

function GlassIcon({ id }: { id: (typeof GLASSES)[number]["id"] }) {
  switch (id) {
    case "champagne":
      return (
        <svg viewBox="0 0 72 104" aria-hidden="true">
          <ellipse className="glass-blush" cx="36" cy="22" rx="11" ry="3.2" />
          <path className="glass-wine" d="M27 24c1.2 16 3.4 26 9 30 5.6-4 7.8-14 9-30" />
          <path d="M25 16h22" />
          <path d="M26.5 18c.4 18 3.2 30 9.5 34.5C42.3 48 45.1 36 45.5 18" />
          <path d="M36 52.5v28" />
          <ellipse cx="36" cy="84" rx="12" ry="2.4" />
          <path className="glass-hair" d="M31 28c1 10 2 16 5 20" />
        </svg>
      );
    case "martinis":
      return (
        <svg viewBox="0 0 72 104" aria-hidden="true">
          <path className="glass-blush" d="M18 22h36L36 48 18 22z" />
          <path className="glass-wine" d="M24 30h24L36 44 24 30z" />
          <path d="M14 18h44L36 50 14 18z" />
          <path d="M36 50v30" />
          <ellipse cx="36" cy="84" rx="13" ry="2.4" />
          <path className="glass-hair" d="M22 24h20" />
          <circle className="glass-wine" cx="42" cy="28" r="1.4" />
        </svg>
      );
    case "craft":
      return (
        <svg viewBox="0 0 72 104" aria-hidden="true">
          <path className="glass-blush" d="M24 28h24v18c0 8-5 13-12 13s-12-5-12-13V28z" />
          <path className="glass-wine" d="M26 40h20c0 6-4 10-10 10s-10-4-10-10z" />
          <path d="M22 22h28v24c0 10-6 16-14 16s-14-6-14-16V22z" />
          <path d="M36 62v16" />
          <ellipse cx="36" cy="82" rx="12" ry="2.3" />
          <path className="glass-hair" d="M28 26h16" />
          <path d="M48 30c5 1 7 6 4 10" />
        </svg>
      );
    case "wine":
      return (
        <svg viewBox="0 0 72 104" aria-hidden="true">
          <path className="glass-blush" d="M24 20h24c0 12-4 22-12 26-8-4-12-14-12-26z" />
          <path className="glass-wine" d="M27 32h18c-.6 7-3.4 13-9 16-5.6-3-8.4-9-9-16z" />
          <path d="M22 16h28c0 16-6 28-14 32-8-4-14-16-14-32z" />
          <path d="M36 48v30" />
          <ellipse cx="36" cy="82" rx="12" ry="2.3" />
          <path className="glass-hair" d="M28 22c1 8 3 14 8 18" />
        </svg>
      );
    case "signature":
      return (
        <svg viewBox="0 0 72 104" aria-hidden="true">
          <ellipse className="glass-blush" cx="36" cy="28" rx="18" ry="6" />
          <path className="glass-wine" d="M20 30c2 10 8 16 16 16s14-6 16-16" />
          <ellipse cx="36" cy="26" rx="20" ry="7" />
          <path d="M16 26c1 14 9 22 20 22s19-8 20-22" />
          <path d="M36 48v30" />
          <ellipse cx="36" cy="82" rx="13" ry="2.4" />
          <path className="glass-hair" d="M24 28c4 2 8 2 12 0" />
          <path d="M50 18c4 3 5 8 1 11" />
        </svg>
      );
    case "beer":
      return (
        <svg viewBox="0 0 72 104" aria-hidden="true">
          <path className="glass-blush" d="M22 30h24v40H22z" />
          <path className="glass-wine" d="M24 48h20v20H24z" />
          <path d="M20 24h28v52H20z" />
          <path d="M48 34h8c4 0 6 4 6 10s-2 10-6 10h-8" />
          <path className="glass-hair" d="M26 28c2-5 6-5 8 0 2-5 6-5 8 0" />
          <path d="M24 24c1-4 5-4 7 0" />
        </svg>
      );
  }
}

export function HeroGlasses() {
  return (
    <ul className="hero-orbit-spin" aria-label="Drinks PartyTenders serves">
      {GLASSES.map((glass, index) => (
        <li key={glass.id} style={{ ["--i" as string]: index }}>
          <div className="hero-glass-upright">
            <button type="button" className="hero-glass">
              <GlassIcon id={glass.id} />
              <span>{glass.label}</span>
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}

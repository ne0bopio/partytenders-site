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
        <svg viewBox="0 0 64 88" aria-hidden="true">
          <path className="glass-fill" d="M24 10h16l-3 28c-.4 8-4 12-5 12s-4.6-4-5-12L24 10z" />
          <path d="M24 10h16l-3 28c-.4 8-4 12-5 12s-4.6-4-5-12L24 10z" />
          <path d="M32 50v22" />
          <path d="M22 74h20" />
        </svg>
      );
    case "martinis":
      return (
        <svg viewBox="0 0 64 88" aria-hidden="true">
          <path className="glass-fill" d="M14 14h36L32 42 14 14z" />
          <path d="M14 14h36L32 42 14 14z" />
          <path d="M32 42v28" />
          <path d="M22 72h20" />
        </svg>
      );
    case "craft":
      return (
        <svg viewBox="0 0 64 88" aria-hidden="true">
          <path className="glass-fill" d="M20 18h24v28c0 8-5 14-12 14s-12-6-12-14V18z" />
          <path d="M20 18h24v28c0 8-5 14-12 14s-12-6-12-14V18z" />
          <path d="M32 60v12" />
          <path d="M22 74h20" />
        </svg>
      );
    case "wine":
      return (
        <svg viewBox="0 0 64 88" aria-hidden="true">
          <path className="glass-fill" d="M20 12h24c0 16-6 26-12 28-6-2-12-12-12-28z" />
          <path d="M20 12h24c0 16-6 26-12 28-6-2-12-12-12-28z" />
          <path d="M32 40v28" />
          <path d="M22 70h20" />
        </svg>
      );
    case "signature":
      return (
        <svg viewBox="0 0 64 88" aria-hidden="true">
          <path className="glass-fill" d="M16 16h32L34 46h-4L16 16z" />
          <path d="M16 16h32L34 46h-4L16 16z" />
          <path d="M32 46v22" />
          <path d="M22 70h20" />
          <path d="M40 22c6 2 8 8 4 12" />
        </svg>
      );
    case "beer":
      return (
        <svg viewBox="0 0 64 88" aria-hidden="true">
          <path className="glass-fill" d="M16 22h26v42H16z" />
          <path d="M16 18h26v50H16z" />
          <path d="M42 28h8c4 0 6 4 6 10s-2 10-6 10h-8" />
          <path d="M20 14c2-4 8-4 10 0 2-4 8-4 10 0" />
        </svg>
      );
  }
}

export function HeroGlasses() {
  return (
    <ul className="hero-glasses" aria-label="Drinks PartyTenders serves">
      {GLASSES.map((glass, index) => (
        <li key={glass.id} style={{ ["--i" as string]: index }}>
          <button type="button" className="hero-glass">
            <GlassIcon id={glass.id} />
            <span>{glass.label}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

export const ORBIT_DRINKS = [
  { id: "champagne", label: "Champagne" },
  { id: "martinis", label: "Martinis" },
  { id: "rose", label: "Signature Rosé" },
  { id: "wine", label: "Fine Wine" },
  { id: "craft", label: "Craft Cocktails" },
  { id: "beer", label: "Draft & Bar" },
] as const;

export type OrbitDrinkId = (typeof ORBIT_DRINKS)[number]["id"];

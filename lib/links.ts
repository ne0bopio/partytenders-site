import {
  FACEBOOK_URL,
  FUSION_URL,
  INSTAGRAM_URL,
  PHONE_DISPLAY,
  PHONE_E164,
} from "./site";

export type HubIcon = "site" | "phone" | "instagram" | "facebook" | "glass";

export type HubLink = {
  href: string;
  label: string;
  detail: string;
  icon: HubIcon;
  featured?: boolean;
  external?: boolean;
};

/** Display handle for an Instagram or Facebook profile URL already in the site. */
export function socialHandle(url: string): string {
  const name = new URL(url).pathname.split("/").filter(Boolean)[0] ?? "";
  return `@${name}`;
}

/**
 * Public destinations for the business-card page.
 * No email: the site does not print one. No ezCater URL is configured.
 */
export const HUB_LINKS: readonly HubLink[] = [
  {
    href: "/#quote",
    label: "Website",
    detail: "Book an event",
    icon: "site",
    featured: true,
  },
  {
    href: `tel:${PHONE_E164}`,
    label: "Call or text",
    detail: PHONE_DISPLAY,
    icon: "phone",
  },
  {
    href: INSTAGRAM_URL,
    label: "Instagram",
    detail: socialHandle(INSTAGRAM_URL),
    icon: "instagram",
    external: true,
  },
  {
    href: FACEBOOK_URL,
    label: "Facebook",
    detail: socialHandle(FACEBOOK_URL),
    icon: "facebook",
    external: true,
  },
  {
    href: FUSION_URL,
    label: "Fusion Mixology Cart",
    detail: "Her mobile cocktail cart",
    icon: "glass",
    external: true,
  },
];

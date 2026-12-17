import type { Metadata } from "next";
import { LinksHub } from "@/components/links-hub";

export const metadata: Metadata = {
  title: "Links",
  description:
    "Bartenders, wait staff and catering for parties in New Jersey, New York and South Florida. Your party, we tend.",
  alternates: { canonical: "/links" },
  openGraph: {
    title: "PartyTenders · Your party, we tend",
    description:
      "Bartenders, wait staff and catering in New Jersey, New York and South Florida.",
    url: "/links",
    images: [
      {
        url: "/fotos/venue-flores.jpg",
        width: 1600,
        height: 1200,
        alt: "Wine on ice at a ballroom wedding under a ceiling of flowers",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "PartyTenders · Your party, we tend",
    description:
      "Bartenders, wait staff and catering in New Jersey, New York and South Florida.",
    images: ["/fotos/venue-flores.jpg"],
  },
};

export default function LinksPage() {
  return <LinksHub />;
}

import { FusionCarousel } from "@/components/fusion-carousel";
import { FUSION_URL } from "@/lib/site";

const FUSION_INSTAGRAM = "https://instagram.com/fusionmixologycart";

export function FusionSection() {
  return (
    <section className="fusion w-cream" id="fusion" data-world="cream" data-reveal>
      <div className="fusion-copy">
        <p className="by reveal" style={{ ["--d" as string]: "0s" }}>
          Sister brand
        </p>
        <h2 className="fusion-h reveal" style={{ ["--d" as string]: "0.06s" }}>
          Fusion Mixology Cart
        </h2>
        <p className="fusion-kicker reveal" style={{ ["--d" as string]: "0.1s" }}>
          NJ · NY · FL
        </p>
        <p className="ltext reveal" style={{ ["--d" as string]: "0.14s" }}>
          A mobile cart for cocktails, mocktails, coffee, waffles and sweet treats.
        </p>
        <div className="links">
          <a href={FUSION_URL} target="_blank" rel="noopener noreferrer">
            Explore the cart
          </a>
          <a href={FUSION_INSTAGRAM} target="_blank" rel="noopener noreferrer">
            Instagram ↗
          </a>
        </div>
      </div>
      <FusionCarousel />
    </section>
  );
}

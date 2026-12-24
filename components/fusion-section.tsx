import { Photo } from "@/components/photo";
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
          Start brunch with coffee and waffles, welcome guests with cocktails
          or mocktails, or finish the evening with mini cheesecake jars.
          Our mobile cart brings your choice of drinks and treats to outdoor
          and seasonal events.
        </p>
        <div className="links">
          <a href={FUSION_URL} target="_blank" rel="noopener noreferrer">
            Visit Fusion Mixology Cart
          </a>
          <a href={FUSION_INSTAGRAM} target="_blank" rel="noopener noreferrer">
            @fusionmixologycart
          </a>
        </div>
      </div>
      <figure className="fusion-photo reveal-mask reveal" style={{ ["--d" as string]: "0.1s" }}>
        <Photo
          src="/fotos/fusion-cart.jpg"
          alt="The Fusion Mixology Cart set up outdoors"
          objectPosition="30% 60%"
          sizes="(min-width: 860px) 420px, 86vw"
          loading="lazy"
        />
      </figure>
    </section>
  );
}

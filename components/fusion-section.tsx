import { Photo } from "@/components/photo";
import { FUSION_URL } from "@/lib/site";

const FUSION_INSTAGRAM = "https://instagram.com/fusionmixologycart";

export function FusionSection() {
  return (
    <section className="fusion w-cream" id="fusion" data-world="cream">
      <div className="fusion-copy">
        <p className="by">Sister brand</p>
        <h2 className="fusion-h">Fusion Mixology Cart</h2>
        <p className="fusion-kicker">NJ · NY · FL</p>
        <p className="ltext">
          A creative, interchangeable mobile mixology and catering cart for
          outdoor and seasonal events. Craft cocktails, mocktails, and custom
          mobile bar experiences from the PartyTenders family of brands.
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
      <figure className="fusion-photo">
        <Photo
          src="/fotos/fusion-cart.jpg"
          alt="The Fusion Mixology Cart set up outdoors"
          objectPosition="30% 60%"
          sizes="(min-width: 860px) 420px, 86vw"
        />
      </figure>
    </section>
  );
}

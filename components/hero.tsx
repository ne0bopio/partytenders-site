import { preload } from "react-dom";
import { HeroActions, HeroLockup } from "@/components/hero-copy";
import { HeroStage } from "@/components/hero-stage";
import { BRAND_POSTER_WEBP } from "@/lib/brand";

export function Hero() {
  preload(BRAND_POSTER_WEBP, { as: "image", type: "image/webp", fetchPriority: "high" });

  return (
    <section className="hero w-night" data-world="night">
      <HeroLockup />
      <HeroStage />
      <HeroActions />
    </section>
  );
}

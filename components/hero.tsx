import { preload } from "react-dom";
import { HeroActions, HeroLockup } from "@/components/hero-copy";
import { HeroStage } from "@/components/hero-stage";
import { HERO_STILL_AVIF_SRCSET, HERO_STILL_SIZES } from "@/lib/hero-runtime";

export function Hero() {
  preload("/hero/still-720.avif", {
    as: "image",
    type: "image/avif",
    fetchPriority: "high",
    imageSrcSet: HERO_STILL_AVIF_SRCSET,
    imageSizes: HERO_STILL_SIZES,
  });

  return (
    <section className="hero w-night" data-world="night">
      <HeroLockup />
      <HeroStage />
      <HeroActions />
    </section>
  );
}

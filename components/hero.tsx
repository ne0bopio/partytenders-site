import { HeroActions, HeroLockup } from "@/components/hero-copy";
import { HeroGlasses } from "@/components/hero-glasses";

export function Hero() {
  return (
    <section className="hero w-night" data-world="night">
      <HeroLockup />
      <HeroGlasses />
      <HeroActions />
    </section>
  );
}

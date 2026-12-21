import { HeroActions, HeroLockup } from "@/components/hero-copy";

export function Hero() {
  return (
    <section className="hero w-night" data-world="night">
      <HeroLockup />
      <HeroActions />
    </section>
  );
}

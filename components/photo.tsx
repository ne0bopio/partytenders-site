import Image from "next/image";

type PhotoProps = {
  src: string;
  alt: string;
  objectPosition: string;
  sizes: string;
  priority?: boolean;
  /** Below-the-fold photos should pass `lazy`. The rest of the collage stays eager. */
  loading?: "eager" | "lazy";
  /** AVIF, then WebP. `src` is the JPEG fallback inside the picture. */
  sources?: {
    avif: string;
    webp: string;
  };
};

/** Event photos. `sources` serves AVIF and WebP ahead of the JPEG. */
export function Photo({
  src,
  alt,
  objectPosition,
  sizes,
  priority = false,
  loading = "eager",
  sources,
}: PhotoProps) {
  const image = (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      unoptimized
      style={{ objectPosition }}
      {...(priority ? { priority: true } : { loading })}
    />
  );

  if (!sources) return image;

  return (
    <picture>
      <source type="image/avif" srcSet={sources.avif} sizes={sizes} />
      <source type="image/webp" srcSet={sources.webp} sizes={sizes} />
      {image}
    </picture>
  );
}

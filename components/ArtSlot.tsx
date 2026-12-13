import fs from "node:fs";
import path from "node:path";
import Image from "next/image";
import sharp from "sharp";
import { artPath } from "@/lib/content";
import { pad } from "@/lib/format";

const blurCache = new Map<string, string>();

async function blurFor(rel: string) {
  if (blurCache.has(rel)) return blurCache.get(rel)!;
  const buf = await sharp(fs.readFileSync(path.join(process.cwd(), "public", rel)))
    .resize(24)
    .webp({ quality: 40 })
    .toBuffer();
  const url = `data:image/webp;base64,${buf.toString("base64")}`;
  blurCache.set(rel, url);
  return url;
}

export type ArtProps = {
  number: number;
  crop: "tall" | "wide";
  accent: string;
  alt: string;
  priority?: boolean;
  sizes: string;
  className?: string;
};

/**
 * Chapter artwork. Drop public/art/chNN-{tall,wide}.webp in and it replaces
 * the placeholder on the next build.
 */
export async function ArtSlot({ number, crop, accent, alt, priority, sizes, className = "" }: ArtProps) {
  const src = artPath(number, crop);
  if (src) {
    return (
      <div className={`grain relative overflow-hidden ${className}`}>
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          placeholder="blur"
          blurDataURL={await blurFor(src)}
          className="object-cover"
        />
      </div>
    );
  }
  return <ArtPlaceholder number={number} crop={crop} accent={accent} alt={alt} className={className} />;
}

export function ArtPlaceholder({
  number,
  crop,
  accent,
  alt,
  className = "",
}: {
  number: number;
  crop: "tall" | "wide";
  accent: string;
  alt: string;
  className?: string;
}) {
  return (
    <div
      role="img"
      aria-label={`${alt} (illustration coming soon)`}
      className={`grain relative overflow-hidden ${className}`}
      style={{
        background: `radial-gradient(120% 90% at ${crop === "wide" ? "72% 20%" : "50% 18%"}, color-mix(in srgb, ${accent} 78%, white 6%) 0%, color-mix(in srgb, ${accent} 52%, #0e0e0e) 46%, color-mix(in srgb, ${accent} 18%, #0e0e0e) 100%)`,
      }}
    >
      {/* horizon line and a single sun disc: a quiet stand-in for key art */}
      <svg
        aria-hidden
        className="absolute inset-0 h-full w-full"
        viewBox={crop === "wide" ? "0 0 2100 900" : "0 0 900 1600"}
        preserveAspectRatio="xMidYMid slice"
      >
        <circle
          cx={crop === "wide" ? 1520 : 450}
          cy={crop === "wide" ? 300 : 520}
          r={crop === "wide" ? 150 : 170}
          fill="#fff"
          opacity="0.12"
        />
        <path
          d={
            crop === "wide"
              ? "M0 640 C 380 600 620 690 1040 650 S 1700 600 2100 640 L2100 900 L0 900Z"
              : "M0 1080 C 220 1040 380 1120 560 1090 S 800 1050 900 1070 L900 1600 L0 1600Z"
          }
          fill="#0e0e0e"
          opacity="0.35"
        />
      </svg>
      <span
        className="label label-bracket absolute bottom-5 left-5 text-[10.5px]"
        style={{ color: "rgb(255 255 255 / 0.78)" }}
      >
        Ch {pad(number)} · art
      </span>
    </div>
  );
}

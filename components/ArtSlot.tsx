import fs from "node:fs";
import path from "node:path";
import Image from "next/image";
import sharp from "sharp";
import { artPath } from "@/lib/content";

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
 * nothing on the next build. Without a file, nothing is rendered.
 */
export async function ArtSlot({ number, crop, alt, priority, sizes, className = "" }: ArtProps) {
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
  return null;
}

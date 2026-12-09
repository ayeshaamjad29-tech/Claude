import Image from "next/image";
import type { Photo } from "@/content/schema";
import { ARCH_HEIGHT, ARCH_WIDTH, archClipPath, archOutlinePath } from "../arch";

const CLIP_ID = "jh-arch-clip";
/** The outer line is the same arch, enlarged around its base. */
const OUTER_SCALE = 1.07;

/**
 * The template's signature: a photograph seen through a cusped Mughal arch,
 * traced in gold. On load the outline is drawn first, then the photo appears.
 */
export function ArchPhoto({ photo, sizes }: { photo: Photo; sizes: string }) {
  const focal = photo.focalPoint ?? { x: 50, y: 50 };
  const outerTransform = `translate(${ARCH_WIDTH / 2} ${ARCH_HEIGHT}) scale(${OUTER_SCALE}) translate(${-ARCH_WIDTH / 2} ${-ARCH_HEIGHT})`;
  const finialY = ARCH_HEIGHT - ARCH_HEIGHT * OUTER_SCALE - 12;

  return (
    <figure className="relative aspect-[4/5] w-full">
      <svg width="0" height="0" className="absolute" aria-hidden focusable="false">
        <clipPath id={CLIP_ID} clipPathUnits="objectBoundingBox">
          <path d={archClipPath} />
        </clipPath>
      </svg>

      <div
        className="absolute inset-0 bg-jh-night-raised"
        style={{ clipPath: `url(#${CLIP_ID})` }}
      >
        <Image
          src={photo.src}
          alt={photo.alt}
          fill
          sizes={sizes}
          preload
          fetchPriority="high"
          className="object-cover motion-safe:animate-[jh-reveal_1.6s_ease-out_0.7s_both]"
          style={{ objectPosition: `${focal.x}% ${focal.y}%` }}
        />
      </div>

      <svg
        viewBox={`0 0 ${ARCH_WIDTH} ${ARCH_HEIGHT}`}
        className="pointer-events-none absolute inset-0 size-full overflow-visible"
        aria-hidden
        focusable="false"
      >
        <g
          fill="none"
          stroke="var(--jh-gold)"
          strokeLinecap="round"
          className="[stroke-dasharray:1] motion-safe:animate-[jh-trace_1.8s_cubic-bezier(.55,0,.25,1)_both]"
        >
          <path d={archOutlinePath} strokeWidth={1.6} pathLength={1} />
          <path
            d={archOutlinePath}
            strokeWidth={1}
            pathLength={1}
            transform={outerTransform}
            opacity={0.7}
          />
        </g>
        <circle cx={ARCH_WIDTH / 2} cy={finialY} r={3.5} fill="var(--jh-gold)" />
      </svg>

      {photo.caption ? (
        <figcaption className="sr-only">{photo.caption}</figcaption>
      ) : null}
    </figure>
  );
}

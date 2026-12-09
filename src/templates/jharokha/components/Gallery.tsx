import type { WeddingSite } from "@/content/schema";
import { GalleryGrid } from "./GalleryGrid";
import { Jhalar } from "./Jhalar";
import { SectionHeading } from "./SectionHeading";

type Gallery = NonNullable<WeddingSite["gallery"]>;

/** Photos on the night ground, where they glow like the evening itself. */
export function Gallery({ gallery, hangFrom }: { gallery: Gallery; hangFrom: string }) {
  if (gallery.photos.length === 0) return null;

  return (
    <section
      data-section="gallery"
      aria-labelledby="jh-gallery"
      className="relative bg-jh-night text-jh-on-night"
    >
      <Jhalar fill={hangFrom} bead="var(--jh-gold)" />
      <div className="mx-auto max-w-6xl px-5 pt-24 pb-20 sm:pt-28 sm:pb-24">
        <SectionHeading
          id="jh-gallery"
          title={gallery.title ?? "Photos"}
          urduTitle={gallery.urduTitle ?? "تصویریں"}
          tone="night"
        />
        <div className="mt-10">
          <GalleryGrid photos={gallery.photos} />
        </div>
      </div>
    </section>
  );
}

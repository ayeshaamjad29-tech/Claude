"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import type { Photo } from "@/content/schema";

const SWIPE_DISTANCE = 50;

/**
 * A mosaic of photos that opens a full-screen viewer. The viewer is a native
 * <dialog>, which traps focus, closes on Escape and returns focus to the
 * photo that opened it.
 */
export function GalleryGrid({ photos }: { photos: Photo[] }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const swipeStart = useRef<number | null>(null);
  const [index, setIndex] = useState<number | null>(null);
  const isOpen = index !== null;
  const photo = isOpen ? photos[index] : null;

  const open = (i: number) => {
    setIndex(i);
    dialogRef.current?.showModal();
  };
  const close = () => dialogRef.current?.close();
  const step = useCallback(
    (delta: number) =>
      setIndex((i) => (i === null ? i : (i + delta + photos.length) % photos.length)),
    [photos.length],
  );

  // Keep the page behind the viewer from scrolling.
  useEffect(() => {
    if (!isOpen) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = previous;
    };
  }, [isOpen]);

  const onPointerDown = (e: PointerEvent) => {
    swipeStart.current = e.clientX;
  };
  const onPointerUp = (e: PointerEvent) => {
    if (swipeStart.current === null) return;
    const distance = e.clientX - swipeStart.current;
    swipeStart.current = null;
    if (Math.abs(distance) >= SWIPE_DISTANCE) step(distance > 0 ? -1 : 1);
  };

  return (
    <>
      <ul className="columns-2 gap-3 sm:gap-4 lg:columns-3">
        {photos.map((item, i) => (
          <li key={item.src} className="mb-3 break-inside-avoid sm:mb-4">
            <button
              type="button"
              onClick={() => open(i)}
              aria-haspopup="dialog"
              className="block w-full bg-jh-night-raised ring-1 ring-jh-gold/15 transition-shadow hover:ring-jh-gold/60 focus-visible:outline-jh-gold"
            >
              <Image
                src={item.src}
                alt={item.alt}
                width={item.width}
                height={item.height}
                sizes="(min-width: 1024px) 380px, 50vw"
                className="h-auto w-full"
                style={
                  item.focalPoint
                    ? { objectPosition: `${item.focalPoint.x}% ${item.focalPoint.y}%` }
                    : undefined
                }
              />
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        aria-label="Photo viewer"
        onClose={() => setIndex(null)}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") step(-1);
          if (e.key === "ArrowRight") step(1);
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
        className="m-0 h-dvh max-h-none w-full max-w-none bg-jh-night-deep p-0 text-jh-on-night backdrop:bg-black/70 open:flex open:flex-col"
      >
        {photo ? (
          <>
            <div className="flex items-center justify-between px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 sm:px-6">
              <p aria-live="polite" className="text-sm text-jh-on-night-muted">
                {index! + 1} of {photos.length}
              </p>
              <button
                type="button"
                onClick={close}
                aria-label="Close photo viewer"
                className="grid size-11 place-items-center rounded-full hover:bg-white/10"
              >
                <svg
                  viewBox="0 0 20 20"
                  aria-hidden
                  className="size-5 stroke-current"
                  strokeWidth={1.6}
                >
                  <path d="M4 4l12 12M16 4L4 16" />
                </svg>
              </button>
            </div>

            <div
              className="relative min-h-0 flex-1 touch-pan-y select-none"
              onPointerDown={onPointerDown}
              onPointerUp={onPointerUp}
              onPointerCancel={() => (swipeStart.current = null)}
            >
              <Image
                key={photo.src}
                src={photo.src}
                alt={photo.alt}
                fill
                sizes="100vw"
                loading="eager"
                draggable={false}
                className="object-contain motion-safe:animate-[jh-reveal_0.35s_ease-out]"
              />
            </div>

            <div className="flex items-center justify-between gap-4 px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6">
              <ViewerButton
                label="Previous photo"
                onClick={() => step(-1)}
                direction="left"
              />
              <p className="text-center font-jh-display text-lg sm:text-xl">
                {photo.caption}
              </p>
              <ViewerButton
                label="Next photo"
                onClick={() => step(1)}
                direction="right"
              />
            </div>
          </>
        ) : null}
      </dialog>
    </>
  );
}

function ViewerButton({
  label,
  onClick,
  direction,
}: {
  label: string;
  onClick: () => void;
  direction: "left" | "right";
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="grid size-12 shrink-0 place-items-center rounded-full border border-jh-gold/40 hover:bg-white/10"
    >
      <svg
        viewBox="0 0 20 20"
        aria-hidden
        className={`size-5 fill-none stroke-current ${direction === "left" ? "" : "rotate-180"}`}
        strokeWidth={1.6}
      >
        <path d="M12.5 4L6.5 10l6 6" />
      </svg>
    </button>
  );
}

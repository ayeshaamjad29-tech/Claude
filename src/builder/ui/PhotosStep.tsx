"use client";

import Image from "next/image";
import { useRef, useState, type ReactNode } from "react";
import type { DraftPhoto } from "../draft";
import { photoFieldId } from "../progress";
import { useBuilder } from "./BuilderProvider";
import { FieldGroup, TextField, buttonClass } from "./fields";
import { StepFrame } from "./StepFrame";
import { shrinkPhoto, uploadPhoto } from "./upload-photo";

const MAX_GALLERY = 30;
/** Narrower than this, a photo can look soft on a large screen. */
const SMALL_WIDTH = 1200;

type Target = "hero" | "gallery";

interface Upload {
  key: number;
  target: Target;
  name: string;
  progress: number;
}

interface Problem {
  target: Target;
  message: string;
}

/** Photos being sent, one at a time so a slow connection isn't shared between them. */
function useUploads() {
  const { editKey, update } = useBuilder();
  const [uploads, setUploads] = useState<Upload[]>([]);
  const [problems, setProblems] = useState<Problem[]>([]);
  const [status, setStatus] = useState("");
  const nextKey = useRef(0);
  const queue = useRef(Promise.resolve());

  const add = (target: Target, files: File[]) => {
    if (files.length === 0) return;
    const items = files.map((file) => ({
      key: nextKey.current++,
      target,
      name: file.name,
      progress: 0,
    }));
    setUploads((current) => [...current, ...items]);
    setProblems((current) => current.filter((problem) => problem.target !== target));
    setStatus(
      files.length === 1 ? "Adding your photo." : `Adding ${files.length} photos.`,
    );

    queue.current = queue.current.then(async () => {
      let added = 0;
      for (const [index, file] of files.entries()) {
        const { key } = items[index];
        const result = await uploadPhoto(editKey, await shrinkPhoto(file), (progress) =>
          setUploads((current) =>
            current.map((item) => (item.key === key ? { ...item, progress } : item)),
          ),
        );
        setUploads((current) => current.filter((item) => item.key !== key));
        if (result.ok) {
          added++;
          update("photos", (photos) =>
            target === "hero"
              ? { ...photos, hero: result.photo }
              : {
                  ...photos,
                  gallery: [...photos.gallery, result.photo].slice(0, MAX_GALLERY),
                },
          );
        } else {
          setProblems((current) => [
            ...current,
            {
              target,
              message: files.length > 1 ? `${file.name}: ${result.error}` : result.error,
            },
          ]);
        }
      }
      if (added > 0) setStatus(added === 1 ? "Photo added." : `${added} photos added.`);
    });
  };

  return { uploads, problems, status, setStatus, add };
}

type Uploads = ReturnType<typeof useUploads>;

export function PhotosStep() {
  const uploads = useUploads();
  return (
    <StepFrame
      stepId="photos"
      intro="Your main photo, and a gallery for the moments you'd like to share. Each photo is saved as soon as it's added."
    >
      <aside className="rounded-3xl bg-sv-indigo/5 p-5 text-sv-muted sm:p-6">
        <h2 className="font-medium text-sv-ink">Before you add photos</h2>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 leading-relaxed">
          <li>
            Photos straight from a phone camera are ideal. Choose sharp ones, at least
            1200 pixels wide.
          </li>
          <li>
            Each photo is made smaller so it loads quickly on phones, and hidden details,
            such as where it was taken, are removed.
          </li>
          <li>Share only photos that everyone in them is happy for guests to see.</li>
        </ul>
      </aside>
      <HeroPhoto uploads={uploads} />
      <Gallery uploads={uploads} />
      <p role="status" className="sr-only">
        {uploads.status}
      </p>
    </StepFrame>
  );
}

function HeroPhoto({ uploads }: { uploads: Uploads }) {
  const { draft, update } = useBuilder();
  const hero = draft.photos.hero;
  const set = (change: Partial<DraftPhoto>) =>
    update("photos", (photos) =>
      photos.hero ? { ...photos, hero: { ...photos.hero, ...change } } : photos,
    );
  const pending = uploads.uploads.filter((item) => item.target === "hero");

  return (
    <FieldGroup
      title="Your main photo"
      description="It appears inside the arch at the top of your website. Portrait photos suit the arch best. Some families prefer not to show the couple before the wedding: henna hands, the venue or flowers look beautiful too."
    >
      {hero ? (
        <div className="grid gap-6 sm:grid-cols-[minmax(0,15rem)_1fr]">
          <FocusPicker photo={hero} onChange={(focalPoint) => set({ focalPoint })} />
          <div className="space-y-6">
            <TextField
              id={photoFieldId(hero.id, "alt")}
              label="Describe the photo"
              hint="One sentence for guests who use screen readers, such as: Hira and Usman laughing under fairy lights."
              value={hero.alt}
              onChange={(alt) => set({ alt })}
              maxLength={300}
              multiline
              rows={2}
            />
            <FocusSliders photo={hero} onChange={(focalPoint) => set({ focalPoint })} />
            <SizeNote photo={hero} />
            <div className="flex flex-wrap items-center gap-2">
              <FileButton
                label="Replace photo"
                onFiles={(files) => uploads.add("hero", files.slice(0, 1))}
              />
              <ConfirmRemove
                label="Remove photo"
                question="Remove your main photo?"
                onRemove={() => {
                  update("photos", (photos) => ({ ...photos, hero: null }));
                  uploads.setStatus("Main photo removed.");
                }}
              />
            </div>
          </div>
        </div>
      ) : pending.length === 0 ? (
        <DropZone
          id="photos-hero"
          label="Choose your main photo"
          onFiles={(files) => uploads.add("hero", files.slice(0, 1))}
        />
      ) : null}
      <UploadProgress items={pending} />
      <Problems problems={uploads.problems} target="hero" />
    </FieldGroup>
  );
}

function Gallery({ uploads }: { uploads: Uploads }) {
  const { draft, update } = useBuilder();
  const gallery = draft.photos.gallery;
  const pending = uploads.uploads.filter((item) => item.target === "gallery");
  const room = MAX_GALLERY - gallery.length - pending.length;

  const move = (index: number, by: -1 | 1) => {
    const to = index + by;
    if (to < 0 || to >= gallery.length) return;
    update("photos", (photos) => {
      const next = [...photos.gallery];
      [next[index], next[to]] = [next[to], next[index]];
      return { ...photos, gallery: next };
    });
    uploads.setStatus(`Photo moved to position ${to + 1} of ${gallery.length}.`);
  };

  const makeMain = (photo: DraftPhoto) => {
    update("photos", (photos) => ({
      hero: photo,
      // The previous main photo takes its place in the gallery.
      gallery: photos.gallery.flatMap((item) =>
        item.id !== photo.id ? [item] : photos.hero ? [photos.hero] : [],
      ),
    }));
    uploads.setStatus("Main photo changed.");
  };

  const set = (id: string, change: Partial<DraftPhoto>) =>
    update("photos", (photos) => ({
      ...photos,
      gallery: photos.gallery.map((item) =>
        item.id === id ? { ...item, ...change } : item,
      ),
    }));

  const add = (files: File[]) => {
    uploads.add("gallery", files.slice(0, Math.max(room, 0)));
    if (files.length > room) {
      uploads.setStatus(
        `Only ${room} more ${room === 1 ? "photo fits" : "photos fit"}: a gallery holds up to ${MAX_GALLERY}.`,
      );
    }
  };

  return (
    <FieldGroup
      title="Photo gallery"
      description={`Up to ${MAX_GALLERY} photos, shown in this order: your engagement, family, the places that matter to you. The gallery appears once it has a photo.`}
    >
      {gallery.length > 0 ? (
        <ol aria-label="Gallery photos" className="space-y-4">
          {gallery.map((photo, index) => (
            <li
              key={photo.id}
              className="grid gap-4 rounded-2xl border border-sv-ink/10 bg-white p-4 sm:grid-cols-[8rem_1fr]"
            >
              <Thumbnail photo={photo} className="aspect-square w-32 sm:w-full" />
              <div className="min-w-0 space-y-5">
                <h3 className="font-medium">
                  Photo {index + 1}{" "}
                  <span className="text-sv-muted">of {gallery.length}</span>
                </h3>
                <TextField
                  id={photoFieldId(photo.id, "alt")}
                  label="Describe the photo"
                  hint="One sentence for guests who use screen readers."
                  value={photo.alt}
                  onChange={(alt) => set(photo.id, { alt })}
                  maxLength={300}
                  autoComplete="off"
                />
                <TextField
                  id={photoFieldId(photo.id, "caption")}
                  label="Caption"
                  hint="Shown under the photo when a guest opens it."
                  value={photo.caption}
                  onChange={(caption) => set(photo.id, { caption })}
                  maxLength={160}
                  optional
                  autoComplete="off"
                />
                <SizeNote photo={photo} />
                <div className="flex flex-wrap items-center gap-x-1 gap-y-2">
                  <MoveButton disabled={index === 0} onClick={() => move(index, -1)}>
                    <span aria-hidden>↑</span> Move earlier
                  </MoveButton>
                  <MoveButton
                    disabled={index === gallery.length - 1}
                    onClick={() => move(index, 1)}
                  >
                    <span aria-hidden>↓</span> Move later
                  </MoveButton>
                  <button
                    type="button"
                    onClick={() => makeMain(photo)}
                    className={buttonClass.quiet}
                  >
                    Use as main photo
                  </button>
                  <ConfirmRemove
                    label="Remove"
                    question="Remove this photo?"
                    onRemove={() => {
                      update("photos", (photos) => ({
                        ...photos,
                        gallery: photos.gallery.filter((item) => item.id !== photo.id),
                      }));
                      uploads.setStatus("Photo removed.");
                    }}
                  />
                </div>
              </div>
            </li>
          ))}
        </ol>
      ) : null}
      <UploadProgress items={pending} />
      <Problems problems={uploads.problems} target="gallery" />
      {room > 0 ? (
        <DropZone id="photos-gallery" label="Add photos" multiple onFiles={add} />
      ) : (
        <p className="text-sv-muted">
          Your gallery is full. Remove a photo to add another.
        </p>
      )}
    </FieldGroup>
  );
}

/** The whole photo, with the focus point marked. Clicking sets it; the sliders do the same from the keyboard. */
function FocusPicker({
  photo,
  onChange,
}: {
  photo: DraftPhoto;
  onChange: (point: DraftPhoto["focalPoint"]) => void;
}) {
  const { x, y } = photo.focalPoint;
  return (
    <div className="space-y-3">
      <div
        className="relative cursor-crosshair overflow-hidden rounded-xl bg-sv-ink/5"
        onClick={(event) => {
          const box = event.currentTarget.getBoundingClientRect();
          const round = (value: number) => Math.round(Math.min(100, Math.max(0, value)));
          onChange({
            x: round(((event.clientX - box.left) / box.width) * 100),
            y: round(((event.clientY - box.top) / box.height) * 100),
          });
        }}
      >
        <Image
          src={photo.src}
          width={photo.width}
          height={photo.height}
          sizes="(min-width: 640px) 15rem, 90vw"
          alt=""
          className="block h-auto w-full"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute size-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_2px_rgb(26_21_48/0.6)]"
          style={{ left: `${x}%`, top: `${y}%` }}
        />
      </div>
      <p className="text-sm text-sv-muted">
        Tap the part of the photo to keep in view when it is cropped, such as your faces.
      </p>
    </div>
  );
}

function FocusSliders({
  photo,
  onChange,
}: {
  photo: DraftPhoto;
  onChange: (point: DraftPhoto["focalPoint"]) => void;
}) {
  const { x, y } = photo.focalPoint;
  const id = photoFieldId(photo.id, "alt").replace(/-alt$/, "");
  return (
    <fieldset className="grid gap-4 sm:grid-cols-[1fr_auto]">
      <legend className="text-[0.9375rem] font-medium">Focus point</legend>
      <div className="space-y-3 pt-2">
        {(
          [
            ["x", "Across", `${x}% from the left`],
            ["y", "Down", `${y}% from the top`],
          ] as const
        ).map(([axis, label, value]) => (
          <div key={axis}>
            <label
              htmlFor={`${id}-focus-${axis}`}
              className="flex justify-between text-sm"
            >
              <span>{label}</span>
              <span className="text-sv-muted">{value}</span>
            </label>
            <input
              id={`${id}-focus-${axis}`}
              type="range"
              min={0}
              max={100}
              step={1}
              value={photo.focalPoint[axis]}
              aria-valuetext={value}
              onChange={(event) =>
                onChange({ ...photo.focalPoint, [axis]: Number(event.target.value) })
              }
              className="mt-1 block h-8 w-full accent-sv-indigo"
            />
          </div>
        ))}
      </div>
      {/* How the arch crops it on a phone. */}
      <div className="pt-2">
        <p className="text-sm text-sv-muted">In the arch</p>
        <Thumbnail
          photo={photo}
          className="mt-1 aspect-[3/4] w-24 rounded-t-full rounded-b-md"
        />
      </div>
    </fieldset>
  );
}

function Thumbnail({ photo, className }: { photo: DraftPhoto; className: string }) {
  return (
    <div className={`relative overflow-hidden rounded-xl bg-sv-ink/5 ${className}`}>
      <Image
        src={photo.src}
        alt=""
        fill
        sizes="8rem"
        className="object-cover"
        style={{ objectPosition: `${photo.focalPoint.x}% ${photo.focalPoint.y}%` }}
      />
    </div>
  );
}

function SizeNote({ photo }: { photo: DraftPhoto }) {
  if (Math.max(photo.width, photo.height) >= SMALL_WIDTH) return null;
  return (
    <p className="text-sm text-sv-muted">
      This photo is {photo.width} × {photo.height} pixels, so it may look soft on large
      screens. A larger copy will look sharper.
    </p>
  );
}

/** Stays focusable at the ends of the list, so focus isn't lost as a photo moves. */
function MoveButton({
  disabled,
  onClick,
  children,
}: {
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-disabled={disabled || undefined}
      onClick={disabled ? undefined : onClick}
      className={`${buttonClass.quiet} aria-disabled:cursor-not-allowed aria-disabled:no-underline aria-disabled:opacity-50`}
    >
      {children}
    </button>
  );
}

function ConfirmRemove({
  label,
  question,
  onRemove,
}: {
  label: string;
  question: string;
  onRemove: () => void;
}) {
  const [asking, setAsking] = useState(false);
  if (!asking) {
    return (
      <button
        type="button"
        onClick={() => setAsking(true)}
        className={buttonClass.danger}
      >
        {label}
      </button>
    );
  }
  return (
    <span role="group" aria-label="Confirm" className="flex flex-wrap items-center gap-2">
      <span>{question}</span>
      <button type="button" onClick={onRemove} className={buttonClass.danger}>
        Yes, remove it
      </button>
      {/* eslint-disable-next-line jsx-a11y/no-autofocus -- focus moves to the choice the couple just opened */}
      <button
        type="button"
        autoFocus
        onClick={() => setAsking(false)}
        className={buttonClass.secondary}
      >
        Keep it
      </button>
    </span>
  );
}

function FileButton({
  id,
  label,
  multiple,
  primary,
  onFiles,
}: {
  id?: string;
  label: string;
  multiple?: boolean;
  primary?: boolean;
  onFiles: (files: File[]) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <button
        id={id}
        type="button"
        onClick={() => input.current?.click()}
        className={primary ? buttonClass.primary : buttonClass.secondary}
      >
        {label}
      </button>
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple={multiple}
        hidden
        onChange={(event) => {
          onFiles([...(event.target.files ?? [])]);
          // Choosing the same file again should still upload it.
          event.target.value = "";
        }}
      />
    </>
  );
}

/** A button to choose photos, which also accepts photos dragged onto it on a computer. */
function DropZone({
  id,
  label,
  multiple,
  onFiles,
}: {
  id: string;
  label: string;
  multiple?: boolean;
  onFiles: (files: File[]) => void;
}) {
  const [over, setOver] = useState(false);
  return (
    <div
      onDragOver={(event) => {
        event.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(event) => {
        event.preventDefault();
        setOver(false);
        const files = [...event.dataTransfer.files].filter((file) =>
          file.type.startsWith("image/"),
        );
        onFiles(multiple ? files : files.slice(0, 1));
      }}
      className={`flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed px-5 py-8 text-center transition-colors ${over ? "border-sv-indigo bg-sv-indigo/5" : "border-sv-ink/20"}`}
    >
      <svg aria-hidden viewBox="0 0 24 24" className="size-8 text-sv-muted">
        <rect
          x="3"
          y="5"
          width="18"
          height="14"
          rx="2.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <circle
          cx="9"
          cy="10"
          r="1.8"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <path
          d="m4 17 5-4.5 3.5 3L16 12l4 4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
      <FileButton id={id} label={label} multiple={multiple} primary onFiles={onFiles} />
      <p className="text-sm text-sv-muted">
        JPEG, PNG or WebP
        <span className="max-lg:hidden">
          , or drag {multiple ? "photos" : "a photo"} here
        </span>
      </p>
    </div>
  );
}

function UploadProgress({ items }: { items: Upload[] }) {
  if (items.length === 0) return null;
  return (
    <ul className="space-y-3">
      {items.map((item, index) => (
        <li key={item.key} className="rounded-xl bg-sv-indigo/5 p-4">
          <label
            htmlFor={`upload-${item.key}`}
            className="flex justify-between gap-3 text-sm"
          >
            <span className="min-w-0 truncate">
              {index === 0 ? "Adding" : "Waiting to add"} {item.name}
            </span>
            <span className="text-sv-muted">{Math.round(item.progress * 100)}%</span>
          </label>
          <progress
            id={`upload-${item.key}`}
            value={item.progress}
            max={1}
            className="mt-2 block h-2 w-full overflow-hidden rounded-full accent-sv-indigo"
          />
        </li>
      ))}
    </ul>
  );
}

function Problems({ problems, target }: { problems: Problem[]; target: Target }) {
  const mine = problems.filter((problem) => problem.target === target);
  if (mine.length === 0) return null;
  return (
    <ul role="alert" className="space-y-1 text-sv-error">
      {mine.map((problem, index) => (
        <li key={index}>{problem.message}</li>
      ))}
    </ul>
  );
}

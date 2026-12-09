"use client";

import type { ReactNode } from "react";
import { catalogue, catalogueList, type PaletteInfo } from "@/templates/catalogue";
import type { TemplateId } from "@/templates/ids";
import { useBuilder } from "./BuilderProvider";
import { StepFrame } from "./StepFrame";

export function DesignStep() {
  const { draft, update } = useBuilder();
  const { templateId } = draft.design;
  const template = catalogue[templateId];
  const palette =
    template.palettes.find((option) => option.id === draft.design.palette) ??
    template.palettes[0];

  const chooseTemplate = (id: TemplateId) =>
    update("design", (current) => {
      const palettes = catalogue[id].palettes;
      const keep = palettes.some((option) => option.id === current.palette);
      return { templateId: id, palette: keep ? current.palette : palettes[0].id };
    });

  return (
    <StepFrame
      stepId="design"
      intro="Choose the look of your website. The preview changes as you choose, and you can change your mind at any time, even after you publish."
    >
      <ChoiceGroup title="Design" description="The layout, shapes and lettering.">
        {catalogueList.map((option) => (
          <Choice
            key={option.id}
            name="design-template"
            checked={option.id === templateId}
            onChange={() => chooseTemplate(option.id)}
            title={option.name}
            description={option.description}
          >
            <Swatches palette={option.palettes[0]} />
          </Choice>
        ))}
      </ChoiceGroup>
      <p className="-mt-4 px-1 text-sm leading-relaxed text-sv-muted">
        More designs are on the way. Soon you&apos;ll also be able to describe the look
        you want in your own words, such as &ldquo;soft pastels and florals for a daytime
        Walima&rdquo;, and ShaadiVerse will suggest a design to match.
      </p>

      <ChoiceGroup
        title="Colours"
        description={`The colours of the ${template.name} design. Each event also keeps its own traditional colours.`}
      >
        {template.palettes.map((option) => (
          <Choice
            key={option.id}
            name="design-palette"
            checked={option.id === palette.id}
            onChange={() =>
              update("design", (current) => ({ ...current, palette: option.id }))
            }
            title={option.name}
            description={option.description}
          >
            <Swatches palette={option} />
          </Choice>
        ))}
      </ChoiceGroup>
    </StepFrame>
  );
}

function ChoiceGroup({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <fieldset className="rounded-3xl border border-sv-ink/10 bg-white/70 p-5 sm:p-7">
      <legend className="float-left w-full font-brand text-2xl leading-tight">
        {title}
      </legend>
      <p className="clear-both pt-1 text-sm leading-relaxed text-sv-muted">
        {description}
      </p>
      <div className="clear-both grid gap-3 pt-5 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

/** A radio button as a card. The ring and tick both mark the choice, so it never relies on colour. */
function Choice({
  name,
  checked,
  onChange,
  title,
  description,
  children,
}: {
  name: string;
  checked: boolean;
  onChange: () => void;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <label className="group relative flex cursor-pointer flex-col gap-3 rounded-2xl border border-sv-ink/15 bg-white p-4 transition-colors hover:border-sv-ink/40 has-checked:border-sv-indigo has-checked:shadow-[0_0_0_1px_var(--color-sv-indigo)] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-sv-indigo">
      <input
        type="radio"
        name={name}
        checked={checked}
        onChange={onChange}
        className="sr-only"
      />
      <span className="flex items-start justify-between gap-3">
        <span className="font-medium">{title}</span>
        <span
          aria-hidden
          className="grid size-6 shrink-0 place-items-center rounded-full border border-sv-ink/30 group-has-checked:border-sv-indigo group-has-checked:bg-sv-indigo group-has-checked:text-sv-pearl [&>svg]:invisible group-has-checked:[&>svg]:visible"
        >
          <svg viewBox="0 0 16 16" className="size-3.5">
            <path
              d="M3 8.5 6.5 12 13 4.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </span>
      {children}
      <span className="text-sm leading-relaxed text-sv-muted">{description}</span>
    </label>
  );
}

function Swatches({ palette }: { palette: PaletteInfo }) {
  return (
    <span aria-hidden className="flex">
      {palette.swatches.map((swatch, index) => (
        <span
          key={swatch.hex}
          title={swatch.name}
          className={`size-9 rounded-full border-2 border-white shadow-[0_0_0_1px_rgb(26_21_48/0.15)] ${index > 0 ? "-ml-2" : ""}`}
          style={{ backgroundColor: swatch.hex }}
        />
      ))}
    </span>
  );
}

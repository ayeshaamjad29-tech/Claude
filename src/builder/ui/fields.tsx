"use client";

import { useState, type InputHTMLAttributes, type ReactNode } from "react";

/**
 * Form controls for the builder, in the ShaadiVerse brand. Every control has
 * a visible label, optional help text and an error slot, all wired to it with
 * aria-describedby, and is at least 44 px tall for thumbs.
 */

export const inputClass =
  "mt-2 block w-full rounded-xl border border-sv-ink/20 bg-white px-4 py-3 text-base text-sv-ink shadow-[inset_0_1px_2px_rgb(26_21_48/0.04)] transition-colors placeholder:text-sv-muted/70 hover:border-sv-ink/35 focus-visible:border-sv-indigo focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sv-indigo aria-invalid:border-sv-error";

export const buttonClass = {
  primary:
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-sv-indigo px-6 text-base font-medium text-sv-pearl transition-colors hover:bg-sv-indigo-raised disabled:opacity-60",
  secondary:
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-sv-ink/20 bg-white px-5 text-base text-sv-ink transition-colors hover:border-sv-ink/50 disabled:opacity-60",
  quiet:
    "inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-base text-sv-indigo underline decoration-sv-indigo/30 underline-offset-4 hover:decoration-sv-indigo",
  danger:
    "inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-base text-sv-error underline decoration-sv-error/40 underline-offset-4 hover:decoration-sv-error",
};

interface FieldFrameProps {
  id: string;
  label: ReactNode;
  hint?: ReactNode;
  error?: string | null;
  optional?: boolean;
  children: (describedBy: string | undefined) => ReactNode;
}

export function FieldFrame({
  id,
  label,
  hint,
  error,
  optional,
  children,
}: FieldFrameProps) {
  const describedBy =
    [hint ? `${id}-hint` : null, error ? `${id}-error` : null]
      .filter(Boolean)
      .join(" ") || undefined;
  return (
    <div>
      <label htmlFor={id} className="block text-[0.9375rem] font-medium">
        {label}
        {optional ? <span className="font-normal text-sv-muted"> (optional)</span> : null}
      </label>
      {hint ? (
        <p id={`${id}-hint`} className="mt-1 text-sm leading-relaxed text-sv-muted">
          {hint}
        </p>
      ) : null}
      {children(describedBy)}
      {error ? (
        <p id={`${id}-error`} className="mt-2 text-sm text-sv-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}

type TextFieldProps = {
  id: string;
  label: ReactNode;
  hint?: ReactNode;
  value: string;
  onChange: (value: string) => void;
  optional?: boolean;
  /** Checked once the field loses focus, then as the couple types. */
  validate?: (value: string) => string | null;
  multiline?: boolean;
  rows?: number;
  urdu?: boolean;
} & Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "id" | "value" | "onChange" | "dir" | "lang" | "className"
>;

export function TextField({
  id,
  label,
  hint,
  value,
  onChange,
  optional,
  validate,
  multiline,
  rows = 4,
  urdu,
  ...rest
}: TextFieldProps) {
  const [checked, setChecked] = useState(false);
  const error = checked && validate ? validate(value) : null;
  const shared = {
    id,
    value,
    "aria-invalid": error ? true : undefined,
    onBlur: () => setChecked(true),
    ...(urdu ? { dir: "rtl" as const, lang: "ur" } : {}),
  };
  const className = `${inputClass}${urdu ? " font-urdu text-xl leading-loose" : ""}`;
  return (
    <FieldFrame id={id} label={label} hint={hint} error={error} optional={optional}>
      {(describedBy) =>
        multiline ? (
          <textarea
            {...shared}
            rows={rows}
            maxLength={rest.maxLength}
            placeholder={rest.placeholder}
            aria-describedby={describedBy}
            onChange={(e) => onChange(e.target.value)}
            className={`${className} resize-y leading-relaxed`}
          />
        ) : (
          <input
            {...rest}
            {...shared}
            aria-describedby={describedBy}
            onChange={(e) => onChange(e.target.value)}
            className={className}
          />
        )
      }
    </FieldFrame>
  );
}

export function CheckboxField({
  id,
  label,
  hint,
  checked,
  onChange,
}: {
  id: string;
  label: ReactNode;
  hint?: ReactNode;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex gap-3">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        aria-describedby={hint ? `${id}-hint` : undefined}
        className="mt-0.5 size-6 shrink-0 accent-sv-indigo"
      />
      <div>
        <label htmlFor={id} className="block text-[0.9375rem] font-medium">
          {label}
        </label>
        {hint ? (
          <p id={`${id}-hint`} className="mt-1 text-sm leading-relaxed text-sv-muted">
            {hint}
          </p>
        ) : null}
      </div>
    </div>
  );
}

export function SelectField({
  id,
  label,
  hint,
  value,
  onChange,
  options,
}: {
  id: string;
  label: ReactNode;
  hint?: ReactNode;
  value: string;
  onChange: (value: string) => void;
  options: readonly { value: string; label: string }[];
}) {
  return (
    <FieldFrame id={id} label={label} hint={hint}>
      {(describedBy) => (
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-describedby={describedBy}
          className={`${inputClass} appearance-none bg-[url("data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%2016%2016'%3E%3Cpath%20d='M4%206l4%204%204-4'%20fill='none'%20stroke='%235e5878'%20stroke-width='1.5'/%3E%3C/svg%3E")] bg-[length:1rem] bg-[position:right_1rem_center] bg-no-repeat pr-10`}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      )}
    </FieldFrame>
  );
}

/** A whole number with − and + buttons, for small counts such as a guest limit. */
export function NumberField({
  id,
  label,
  hint,
  value,
  onChange,
  min,
  max,
}: {
  id: string;
  label: ReactNode;
  hint?: ReactNode;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
}) {
  const clamp = (n: number) => Math.min(max, Math.max(min, n));
  return (
    <FieldFrame id={id} label={label} hint={hint}>
      {(describedBy) => (
        <div className="mt-2 flex items-center gap-2">
          <button
            type="button"
            onClick={() => onChange(clamp(value - 1))}
            disabled={value <= min}
            className={`${buttonClass.secondary} size-11 px-0 text-xl`}
            aria-label="One fewer"
          >
            −
          </button>
          <input
            id={id}
            type="number"
            inputMode="numeric"
            min={min}
            max={max}
            value={value}
            onChange={(e) => {
              const n = Number.parseInt(e.target.value, 10);
              if (!Number.isNaN(n)) onChange(clamp(n));
            }}
            aria-describedby={describedBy}
            className={`${inputClass} mt-0 w-20 text-center`}
          />
          <button
            type="button"
            onClick={() => onChange(clamp(value + 1))}
            disabled={value >= max}
            className={`${buttonClass.secondary} size-11 px-0 text-xl`}
            aria-label="One more"
          >
            +
          </button>
        </div>
      )}
    </FieldFrame>
  );
}

/** Suggested wording the couple can drop into a field with one tap. */
export function Suggestions({
  label,
  options,
}: {
  label: string;
  options: readonly {
    key: string;
    text: ReactNode;
    pick: () => void;
    matches: boolean;
  }[];
}) {
  return (
    <div className="mt-3">
      <p className="text-sm text-sv-muted">{label}</p>
      <ul className="mt-2 flex flex-col gap-2">
        {options.map((option) => (
          <li key={option.key}>
            <button
              type="button"
              aria-pressed={option.matches}
              onClick={option.pick}
              className="w-full rounded-xl border border-dashed border-sv-ink/25 bg-white/60 px-4 py-2.5 text-left text-sm leading-relaxed transition-colors hover:border-sv-indigo hover:bg-white aria-pressed:border-solid aria-pressed:border-sv-indigo aria-pressed:bg-sv-indigo/5"
            >
              {option.text}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** A titled group of fields, such as one partner's details. */
export function FieldGroup({
  title,
  description,
  children,
}: {
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
}) {
  return (
    <fieldset className="rounded-3xl border border-sv-ink/10 bg-white/70 p-5 sm:p-7">
      <legend className="float-left w-full font-brand text-2xl leading-tight">
        {title}
      </legend>
      {description ? (
        <p className="clear-both pt-1 text-sm leading-relaxed text-sv-muted">
          {description}
        </p>
      ) : null}
      <div className="clear-both space-y-6 pt-5">{children}</div>
    </fieldset>
  );
}

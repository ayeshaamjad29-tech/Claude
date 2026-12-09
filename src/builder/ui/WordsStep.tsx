"use client";

import { BISMILLAH, closingLines, invitationMessages } from "../presets";
import type { SiteDraft } from "../draft";
import { useBuilder } from "./BuilderProvider";
import { CheckboxField, FieldGroup, Suggestions, TextField } from "./fields";
import { StepFrame } from "./StepFrame";

export function WordsStep() {
  const { draft, update, copy } = useBuilder();
  const words = draft.words;
  const set = <K extends keyof SiteDraft["words"]>(
    field: K,
    value: SiteDraft["words"][K],
  ) => update("words", (current) => ({ ...current, [field]: value }));

  return (
    <StepFrame
      stepId="words"
      intro="The lines guests read first and last, and, if you like, the story of how you met. Pick a suggestion or write your own."
    >
      <FieldGroup title="The invitation">
        <CheckboxField
          id="words-bismillah"
          label={
            <>
              Begin with the Bismillah{" "}
              <span lang="ur" dir="rtl" className="font-urdu text-lg font-normal">
                {BISMILLAH.text}
              </span>
            </>
          }
          hint={copy("invitation.invocation").description}
          checked={words.bismillah}
          onChange={(value) => set("bismillah", value)}
        />
        <div>
          <TextField
            id="words-message"
            label={copy("invitation.message").title}
            hint="One sentence above your names."
            value={words.message}
            onChange={(value) => set("message", value)}
            maxLength={240}
            multiline
            rows={2}
          />
          <Suggestions
            label="Or choose one:"
            options={invitationMessages.map((message) => ({
              key: message,
              text: message,
              matches: words.message.trim() === message,
              pick: () => set("message", message),
            }))}
          />
        </div>
      </FieldGroup>

      <FieldGroup
        title="Your story"
        description="Optional. Leave both boxes empty and your website simply won't have a story section."
      >
        <TextField
          id="words-storyLede"
          label={copy("story.lede").title}
          hint={copy("story.lede").description}
          value={words.storyLede}
          onChange={(value) => set("storyLede", value)}
          maxLength={300}
          multiline
          rows={2}
          optional
          placeholder="We met at a cousin's dholki, on opposite teams of a tappay contest…"
        />
        <TextField
          id="words-storyBody"
          label="The rest of your story"
          hint="Leave an empty line between paragraphs."
          value={words.storyBody}
          onChange={(value) => set("storyBody", value)}
          maxLength={4000}
          multiline
          rows={8}
          optional
        />
      </FieldGroup>

      <FieldGroup
        title="The closing line"
        description="Shown at the foot of your website."
      >
        <TextField
          id="words-closing"
          label={copy("closing.message").title}
          value={words.closing}
          onChange={(value) => set("closing", value)}
          maxLength={120}
          optional
          autoComplete="off"
        />
        <TextField
          id="words-urduClosing"
          label={copy("closing.urduMessage").title}
          value={words.urduClosing}
          onChange={(value) => set("urduClosing", value)}
          maxLength={120}
          optional
          urdu
          autoComplete="off"
        />
        <Suggestions
          label="Or choose a pair:"
          options={closingLines.map((line) => ({
            key: line.message,
            text: (
              <>
                {line.message}
                <span lang="ur" dir="rtl" className="ml-3 font-urdu text-base">
                  {line.urdu}
                </span>
              </>
            ),
            matches:
              words.closing.trim() === line.message &&
              words.urduClosing.trim() === line.urdu,
            pick: () =>
              update("words", (current) => ({
                ...current,
                closing: line.message,
                urduClosing: line.urdu,
              })),
          }))}
        />
      </FieldGroup>
    </StepFrame>
  );
}

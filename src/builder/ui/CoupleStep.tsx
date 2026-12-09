"use client";

import { commonCities, timeZones } from "../presets";
import { useBuilder } from "./BuilderProvider";
import { FieldGroup, SelectField, TextField } from "./fields";
import { StepFrame } from "./StepFrame";

const people = [
  {
    title: "The bride",
    note: "Her name is shown first, as on a card.",
    family: "Daughter of Mrs. … & Mr. …",
  },
  { title: "The groom", note: undefined, family: "Son of Mrs. … & Mr. …" },
] as const;

export function CoupleStep() {
  const { draft, update, copy } = useBuilder();
  const { partners, city, timeZone } = draft.couple;

  const setPartner = (
    index: number,
    field: keyof (typeof partners)[number],
    value: string,
  ) =>
    update("couple", (couple) => ({
      ...couple,
      partners: couple.partners.map((partner, i) =>
        i === index ? { ...partner, [field]: value } : partner,
      ) as typeof couple.partners,
    }));

  return (
    <StepFrame
      stepId="couple"
      intro="Start with the two of you. Names appear exactly as you type them, so use the spelling on your cards."
    >
      {partners.map((partner, index) => {
        const field = (name: string) => `partner-${index}-${name}`;
        return (
          <FieldGroup
            key={index}
            title={people[index].title}
            description={people[index].note}
          >
            <TextField
              id={field("firstName")}
              label={copy("partners.0.firstName").title}
              hint={copy("partners.0.firstName").description}
              value={partner.firstName}
              onChange={(value) => setPartner(index, "firstName", value)}
              maxLength={40}
              autoComplete="off"
              autoCapitalize="words"
            />
            <TextField
              id={field("fullName")}
              label={copy("partners.0.fullName").title}
              hint={copy("partners.0.fullName").description}
              value={partner.fullName}
              onChange={(value) => setPartner(index, "fullName", value)}
              maxLength={80}
              autoComplete="off"
              autoCapitalize="words"
            />
            <TextField
              id={field("urduName")}
              label={copy("partners.0.urduName").title}
              hint={copy("partners.0.urduName").description}
              value={partner.urduName}
              onChange={(value) => setPartner(index, "urduName", value)}
              maxLength={40}
              optional
              urdu
              autoComplete="off"
            />
            <TextField
              id={field("parents")}
              label={copy("partners.0.parents").title}
              hint={copy("partners.0.parents").description}
              value={partner.parents}
              onChange={(value) => setPartner(index, "parents", value)}
              maxLength={160}
              optional
              placeholder={people[index].family}
              autoComplete="off"
            />
          </FieldGroup>
        );
      })}

      <FieldGroup title="Where">
        <TextField
          id="couple-city"
          label={copy("city").title}
          hint={copy("city").description}
          value={city}
          onChange={(value) => update("couple", (couple) => ({ ...couple, city: value }))}
          maxLength={60}
          list="couple-city-suggestions"
          autoComplete="off"
        />
        <datalist id="couple-city-suggestions">
          {commonCities.map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>
        <SelectField
          id="couple-timeZone"
          label={copy("timeZone").title}
          hint="Every time on your website is shown in this time zone, so guests travelling from abroad see the local time of each event."
          value={timeZone}
          onChange={(value) =>
            update("couple", (couple) => ({ ...couple, timeZone: value }))
          }
          options={timeZones.map((zone) => ({ value: zone.id, label: zone.label }))}
        />
      </FieldGroup>
    </StepFrame>
  );
}

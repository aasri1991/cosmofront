"use client";

import { ConsentAnswerButton } from "../consent-answer-button/consent-answer-button.tsx";
import { useConsent } from "../consent.context.ts";
import type { PartProps } from "../consent.types.ts";

// Stores the purposes ticked one by one; only while customizing.
export function ConsentSave(props: PartProps<"button">) {
  const { customizing } = useConsent("Save");
  if (!customizing) {
    return null;
  }
  return (
    <ConsentAnswerButton
      piece="Save"
      {...props}
      onAnswer={(state) => state.answer((purpose) => state.picked[purpose] === true)}
    />
  );
}

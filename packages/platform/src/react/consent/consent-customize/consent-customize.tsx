"use client";

import { ConsentAnswerButton } from "../consent-answer-button/consent-answer-button.tsx";
import { useConsent } from "../consent.context.ts";
import type { PartProps } from "../consent.types.ts";

// Opens the choice purpose by purpose; gone once open.
export function ConsentCustomize(props: PartProps<"button">) {
  const { customizing } = useConsent("Customize");
  if (customizing) {
    return null;
  }
  return <ConsentAnswerButton piece="Customize" {...props} onAnswer={(state) => state.customize()} />;
}

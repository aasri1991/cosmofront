"use client";

import { ConsentAnswerButton } from "../consent-answer-button/consent-answer-button.tsx";
import type { PartProps } from "../consent.types.ts";

export const ConsentRefuse = (props: PartProps<"button">) => (
  <ConsentAnswerButton piece="Refuse" {...props} onAnswer={(state) => state.answer(() => false)} />
);

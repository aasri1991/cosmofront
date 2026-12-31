"use client";

import { ConsentAnswerButton } from "../consent-answer-button/consent-answer-button.tsx";
import type { PartProps } from "../consent.types.ts";

export const ConsentAccept = (props: PartProps<"button">) => (
  <ConsentAnswerButton piece="Accept" {...props} onAnswer={(state) => state.answer(() => true)} />
);

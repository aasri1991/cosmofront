"use client";

import type { ReactNode } from "react";

import { readPurposes } from "../../../consent/store.ts";
import { PurposeContext, useConsent } from "../consent.context.ts";

// Its children once per purpose asked, each with its own Purpose and Toggle.
export function ConsentChoices({ children }: { children: ReactNode }) {
  const { asked } = useConsent("Choices");
  return readPurposes(asked).map((purpose) => (
    <PurposeContext key={purpose} value={purpose}>
      {children}
    </PurposeContext>
  ));
}

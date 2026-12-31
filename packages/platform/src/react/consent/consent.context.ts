import { createContext, useContext } from "react";

import type { Choices, Purpose } from "../../consent/store.ts";

export interface ConsentState {
  // What the banner asks, comma separated: a string, so the store's snapshot compares by value.
  asked: string;
  leads: boolean;
  customizing: boolean;
  customize: () => void;
  picked: Choices;
  pick: (purpose: Purpose, accepted: boolean) => void;
  answer: (accepts: (purpose: Purpose) => boolean) => void;
}

export const ConsentContext = createContext<ConsentState | undefined>(undefined);
export const PurposeContext = createContext<Purpose | undefined>(undefined);

export function useConsent(part: string): ConsentState {
  const state = useContext(ConsentContext);
  if (state === undefined) {
    throw new Error(`Consent.${part} goes inside Consent.Root.`);
  }
  return state;
}

export function usePurpose(part: string): Purpose {
  const purpose = useContext(PurposeContext);
  if (purpose === undefined) {
    throw new Error(`Consent.${part} goes inside Consent.Choices.`);
  }
  return purpose;
}

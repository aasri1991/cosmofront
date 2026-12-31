"use client";

import { useEffect, useId, useState, useSyncExternalStore, type ReactNode } from "react";

import {
  askedPurposes,
  holdRoot,
  leadsBanner,
  readPurposes,
  storeConsent,
  storedChoices,
  subscribeToConsent,
  type Choices,
  type Purpose,
} from "../../../consent/store.ts";
import { ConsentContext } from "../consent.context.ts";

// Holds one banner's state. Several roots may be on a page, one next to each gated content: the first alone shows
// its banner, so a page that gates nothing ships none of this.
export function ConsentRoot({ children }: { children: ReactNode }) {
  const root = useId();
  useEffect(() => holdRoot(root), [root]);
  const leads = useSyncExternalStore(
    subscribeToConsent,
    () => leadsBanner(root),
    () => false,
  );
  const asked = useSyncExternalStore(subscribeToConsent, askedPurposes, () => "");
  const [customizing, setCustomizing] = useState(false);
  const [picked, setPicked] = useState<Choices>({});
  const answer = (accepts: (purpose: Purpose) => boolean) => {
    const choices: Choices = {};
    for (const purpose of readPurposes(asked)) {
      choices[purpose] = accepts(purpose);
    }
    setCustomizing(false);
    storeConsent(choices);
  };
  return (
    <ConsentContext
      value={{
        asked,
        leads,
        customizing,
        customize: () => {
          setPicked(storedChoices());
          setCustomizing(true);
        },
        picked,
        pick: (purpose, accepted) => setPicked({ ...picked, [purpose]: accepted }),
        answer,
      }}
    >
      {children}
    </ConsentContext>
  );
}

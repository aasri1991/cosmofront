"use client";

import type { ComponentPropsWithoutRef } from "react";

import { useConsent, usePurpose } from "../consent.context.ts";

// The purpose's checkbox; only while customizing.
export function ConsentToggle(props: Omit<ComponentPropsWithoutRef<"input">, "type" | "checked">) {
  const purpose = usePurpose("Toggle");
  const { customizing, picked, pick } = useConsent("Toggle");
  if (!customizing) {
    return null;
  }
  return (
    <input
      {...props}
      type="checkbox"
      checked={picked[purpose] === true}
      onChange={(event) => pick(purpose, event.target.checked)}
    />
  );
}

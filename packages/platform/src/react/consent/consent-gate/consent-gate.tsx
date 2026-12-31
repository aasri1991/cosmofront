"use client";

import { useEffect, useId, useSyncExternalStore, type ReactNode } from "react";

import { consentOf, holdGate, subscribeToConsent, type Purpose } from "../../../consent/store.ts";

// What it wraps renders once the visitor accepted its purpose: a vendor's script or frame goes in it.
export function ConsentGate({
  purpose,
  fallback = null,
  children,
}: {
  purpose: Purpose;
  fallback?: ReactNode;
  children: ReactNode;
}) {
  const holder = useId();
  useEffect(() => holdGate(holder, purpose), [holder, purpose]);
  const choice = useSyncExternalStore(
    subscribeToConsent,
    () => consentOf(purpose),
    () => "unset",
  );
  return choice === "accepted" ? children : fallback;
}

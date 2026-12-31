"use client";

import type { Purpose } from "../../../consent/store.ts";
import { Slot } from "../../slot/slot.tsx";
import { usePurpose } from "../consent.context.ts";
import type { PartProps } from "../consent.types.ts";

// The purpose's name, in the words the site gives.
export function ConsentPurpose({
  labels,
  asChild = false,
  ...props
}: PartProps<"span"> & { labels: Record<Purpose, string> }) {
  const purpose = usePurpose("Purpose");
  const Element = asChild ? Slot : "span";
  return <Element {...props}>{labels[purpose]}</Element>;
}

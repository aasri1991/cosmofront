"use client";

import { Slot } from "../../slot/slot.tsx";
import { useConsent } from "../consent.context.ts";
import type { PartProps } from "../consent.types.ts";

// Shown while something is asked: a purpose held on the page the visitor has not chosen on, or every purpose once
// reopened.
export function ConsentBanner({ asChild = false, ...props }: PartProps<"div">) {
  const { asked, leads } = useConsent("Banner");
  if (!leads || asked === "") {
    return null;
  }
  const Element = asChild ? Slot : "div";
  return <Element role="dialog" {...props} />;
}

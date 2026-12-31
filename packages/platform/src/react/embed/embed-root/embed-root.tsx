"use client";

import { useState, type ComponentPropsWithoutRef } from "react";

import { Slot } from "../../slot/slot.tsx";
import { EmbedContext } from "../embed.context.ts";

type DivProps = ComponentPropsWithoutRef<"div"> & { asChild?: boolean };

// Third-party content loaded on the visitor's click, never before: until then a poster, a play link and a notice,
// which without scripts is a plain link to the vendor.
export function EmbedRoot({
  src,
  title,
  asChild = false,
  children,
  ...props
}: DivProps & { src: string; title: string }) {
  const [shown, setShown] = useState(false);
  const Element = asChild ? Slot : "div";
  return (
    <EmbedContext value={{ src, title, shown, show: () => setShown(true) }}>
      <Element data-embed={shown ? "shown" : "waiting"} {...props}>
        {children}
      </Element>
    </EmbedContext>
  );
}

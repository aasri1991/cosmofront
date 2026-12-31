"use client";

import type { ComponentPropsWithoutRef } from "react";

import { afterOwn } from "../../react.helpers.ts";
import { Slot } from "../../slot/slot.tsx";
import { useEmbed } from "../embed.context.ts";

export function EmbedPlay({
  asChild = false,
  children,
  onClick,
  ...props
}: ComponentPropsWithoutRef<"a"> & { asChild?: boolean }) {
  const { src, shown, show } = useEmbed("Play");
  if (shown) {
    return null;
  }
  const Element = asChild ? Slot : "a";
  return (
    <Element
      href={src}
      rel="noopener noreferrer"
      {...props}
      onClick={afterOwn(onClick, (event) => {
        event.preventDefault();
        show();
      })}
    >
      {children}
    </Element>
  );
}

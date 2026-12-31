"use client";

import type { ComponentPropsWithoutRef } from "react";

import { Slot } from "../../slot/slot.tsx";
import { useEmbed } from "../embed.context.ts";

export function EmbedNotice({ asChild = false, ...props }: ComponentPropsWithoutRef<"p"> & { asChild?: boolean }) {
  const { shown } = useEmbed("Notice");
  if (shown) {
    return null;
  }
  const Element = asChild ? Slot : "p";
  return <Element {...props} />;
}

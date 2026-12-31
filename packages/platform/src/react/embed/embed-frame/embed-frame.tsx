"use client";

import type { ComponentPropsWithoutRef } from "react";

import { useEmbed } from "../embed.context.ts";

export function EmbedFrame(props: ComponentPropsWithoutRef<"iframe">) {
  const { src, title, shown } = useEmbed("Frame");
  if (!shown) {
    return null;
  }
  return (
    <iframe
      src={src}
      title={title}
      referrerPolicy="no-referrer"
      allow="fullscreen; picture-in-picture"
      sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
      {...props}
    />
  );
}

"use client";

import type { ReactNode } from "react";

import { useEmbed } from "../embed.context.ts";

// What shows until the visitor plays: a still, usually the site's Picture.
export function EmbedPoster({ children }: { children: ReactNode }) {
  return useEmbed("Poster").shown ? null : children;
}

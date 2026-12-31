import type { ComponentPropsWithoutRef } from "react";

export type PartProps<Tag extends "div" | "button" | "span"> = ComponentPropsWithoutRef<Tag> & {
  asChild?: boolean;
};

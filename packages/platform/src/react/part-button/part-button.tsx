import type { ComponentPropsWithoutRef } from "react";

import { afterOwn } from "../react.helpers.ts";
import { Slot } from "../slot/slot.tsx";

// A part that is a button. With `asChild` it is the site's own element, which keeps its own kind: a link gets no
// `type`.
export function PartButton({
  asChild = false,
  onPress,
  onClick,
  ...props
}: ComponentPropsWithoutRef<"button"> & { asChild?: boolean; onPress: () => void }) {
  const press = afterOwn(onClick, onPress);
  if (asChild) {
    return <Slot {...props} onClick={press} />;
  }
  return <button type="button" {...props} onClick={press} />;
}

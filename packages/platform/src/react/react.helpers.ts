import type { MouseEvent } from "react";

export const joinClasses = (...classes: (string | undefined)[]): string | undefined => {
  const joined = classes.filter((name) => name !== undefined && name !== "").join(" ");
  return joined === "" ? undefined : joined;
};

// The site's own handler runs first, and stops the part's by preventing the event's default.
export const afterOwn =
  <Target>(own: ((event: MouseEvent<Target>) => void) | undefined, part: (event: MouseEvent<Target>) => void) =>
  (event: MouseEvent<Target>): void => {
    own?.(event);
    if (!event.defaultPrevented) {
      part(event);
    }
  };

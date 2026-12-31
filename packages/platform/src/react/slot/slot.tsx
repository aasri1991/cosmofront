import { cloneElement, isValidElement, type HTMLAttributes, type ReactNode } from "react";

import { afterOwn, joinClasses } from "../react.helpers.ts";

type SlotProps = HTMLAttributes<HTMLElement> & { children?: ReactNode };

// `asChild`: the part's behavior and attributes go onto the one element the site gave instead of the part's own.
export function Slot({ children, className, onClick, ...props }: SlotProps) {
  if (!isValidElement<HTMLAttributes<HTMLElement>>(children)) {
    return null;
  }
  const own = children.props;
  const classes = joinClasses(className, own.className);
  return cloneElement(children, {
    ...props,
    ...own,
    ...(classes === undefined ? {} : { className: classes }),
    onClick: afterOwn(own.onClick, (event) => onClick?.(event)),
  });
}

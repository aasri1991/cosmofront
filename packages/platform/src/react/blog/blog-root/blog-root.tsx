import type { ReactNode } from "react";

import { joinClasses } from "../../react.helpers.ts";

export function BlogRoot({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={joinClasses("blog-body", className)}>{children}</div>;
}

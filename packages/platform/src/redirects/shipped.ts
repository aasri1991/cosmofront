import type { RedirectLine } from "./redirect-match.ts";

// The site's list as a publish ships it inside the live version: empty until then. The platform's build writes this
// module of the installed package, whatever it holds, and never a file of the site's own code.
export const SHIPPED: readonly RedirectLine[] = [];

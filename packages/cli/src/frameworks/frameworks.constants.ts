import type { Framework } from "./frameworks.types.ts";

// The framework a site described to the assistant starts with, and the first one offered.
export const FIRST_FRAMEWORK: Framework = { id: "next", name: "Next.js", packages: ["next", "vinext"] };

// The frameworks a site is written with: each has a boilerplate a new site starts from, and is known in a project
// by the packages its package.json lists.
export const FRAMEWORKS: readonly Framework[] = [
  FIRST_FRAMEWORK,
  { id: "tanstack-start", name: "TanStack Start", packages: ["@tanstack/react-start"] },
  { id: "astro", name: "Astro", packages: ["astro"] },
];

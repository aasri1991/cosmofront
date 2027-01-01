import type { Manager } from "./managers.types.ts";

export const DEFAULT_RUNNER = "npx";

export const MANAGERS: readonly Manager[] = [
  {
    name: "pnpm",
    lockfile: "pnpm-lock.yaml",
    install: ["install", "--frozen-lockfile", "--ignore-scripts"],
    dev: "pnpm dev",
    runner: "pnpm dlx",
    runDev: (extra) => ["run", "dev", ...extra],
    get: "npm install --global pnpm, or see https://pnpm.io/installation",
  },
  {
    name: "npm",
    lockfile: "package-lock.json",
    install: ["ci", "--ignore-scripts"],
    dev: "npm run dev",
    runner: DEFAULT_RUNNER,
    runDev: (extra) => ["run", "dev", ...(extra.length > 0 ? ["--", ...extra] : [])],
    get: "it comes with Node.js: https://nodejs.org",
  },
  {
    name: "bun",
    lockfile: "bun.lock",
    install: ["install", "--frozen-lockfile", "--ignore-scripts"],
    dev: "bun run dev",
    runner: "bunx",
    runDev: (extra) => ["run", "dev", ...extra],
    get: "see https://bun.sh/docs/installation",
  },
];

// What people type after `npx`, `pnpm dlx` or `bunx`: the package's name on npm.
export const COMMAND = "cosmofront";

export const APP_VARIABLE = "COSMOFRONT_APP";

export const SITE_NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// `main` is what is online, and only a publication moves it: a developer starts from the draft.
export const DRAFT_BRANCH = "draft";

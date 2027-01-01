import { TYPED } from "../settings/settings.ts";
import { HELD_REFUSALS } from "../site/site.constants.ts";

export const CATALOG_USAGE = `Usage: ${TYPED} catalog search [--type <type>] [<words>…]
       ${TYPED} catalog add <id> <folder from the site's root, such as src/components/home-hero>`;

export const REFUSALS: Readonly<Record<number, string>> = {
  ...HELD_REFUSALS,
  400: "The app refused this request.",
  429: "Too many calls in a row: wait a minute, then run the command again.",
};

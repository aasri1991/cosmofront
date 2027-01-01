import { HELD_REFUSALS } from "../site/site.constants.ts";

export const REFUSALS: Readonly<Record<number, string>> = {
  ...HELD_REFUSALS,
  429: "Too many starts in a row: wait a minute, then run the command again.",
};

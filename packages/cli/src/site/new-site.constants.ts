import { HELD_REFUSALS, SIGN_IN_AGAIN } from "./site.constants.ts";

// By the code the app answers.
export const NEW_SITE_REFUSALS: Readonly<Record<number, string>> = {
  ...HELD_REFUSALS,
  400: "The app refused this name: choose a shorter one, or another one.",
  404: `This computer's token was removed: ${SIGN_IN_AGAIN}.`,
  409: "This account holds as many sites without a plan as it may keep. Give one a plan or delete one, then run the command again.",
  429: "Too many sites in a row: wait a minute, then run the command again.",
};

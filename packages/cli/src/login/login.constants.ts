// A check that got no answer is made again, each wait twice the last and never longer than this, this many times in a
// row: the sign-in then ends with the reason.
export const SLOWEST_PAUSE_MS = 15_000;
export const FAILED_CHECKS = 5;

export const UNKNOWN_REQUEST = "The request is no longer known. Run the command again.";

export const EXPIRED_REQUEST = "The request expired before it was approved. Run the command again.";

export const ENDINGS: ReadonlyMap<string, string> = new Map([
  ["refused", "The request was refused in the browser. Nothing was given to this computer."],
  ["expired", EXPIRED_REQUEST],
  [
    "limit",
    "This account already holds as many git tokens as it may. Remove one in the Credentials tab of a site's Developer settings, then run the command again.",
  ],
  ["unknown", UNKNOWN_REQUEST],
]);

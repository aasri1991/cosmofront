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

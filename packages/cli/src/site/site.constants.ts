import { TYPED } from "../settings/settings.ts";

export const NOT_A_SITE_FOLDER = `Run the command from a site's folder, as ${TYPED} clone, create or import made it.`;

// The remote import adds to a project, which keeps its own origin. A folder that has it is that site's.
export const SITE_REMOTE = "cosmofront";

export const CLONE_REMOTE = "origin";

export const SIGN_IN_AGAIN = `sign in again with ${TYPED} login`;

// By the code the app answers.
export const HELD_REFUSALS: Readonly<Record<number, string>> = {
  404: `This site is not one of yours, or this computer's token was removed: ${SIGN_IN_AGAIN}.`,
  503: "Developer access is not open on this app for now.",
};

const IN_CREDENTIALS = "the Credentials tab of a site's Developer settings";

export const SIGNED_OUT = "Signed out: this computer's token is revoked and git no longer holds it.";

export const ALREADY_REMOVED =
  "Signed out: the platform no longer knew this computer's token, which had been removed already, and git no longer holds it.";

export const NO_TOKEN_HERE = `Signed out: git held no token for this computer, so none was revoked. If one is still listed in ${IN_CREDENTIALS}, remove it there.`;

export const notRevoked = (app: string, status: number): string =>
  `${app} did not revoke the token (${String(status)}), which may still be valid: this computer keeps it. Run the command again, or remove the token in ${IN_CREDENTIALS}.`;

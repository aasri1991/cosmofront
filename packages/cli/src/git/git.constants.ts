// git never asks in the terminal: a credential it lacks is a plain failure the command explains.
export const QUIET = { GIT_TERMINAL_PROMPT: "0", GCM_INTERACTIVE: "never" };

// The helper this command sets when git has none for the host.
export const OWN_HELPER = "store";

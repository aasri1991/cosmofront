import { ask } from "../api/api.ts";
import { forgetCredential, readCredential } from "../git/git.ts";
import type { Machine } from "../machine/machine.types.ts";
import { forgetState, readState } from "../state/state.ts";
import { ALREADY_REMOVED, NO_TOKEN_HERE, notRevoked, SIGNED_OUT } from "./logout.constants.ts";

// What the platform did with the token. A refusal that says nothing of the token stops the command: the computer
// keeps what it holds, so the command can be run again.
async function revoke(app: string, login: string, token: string): Promise<string> {
  const { status, answer } = await ask(app, "/device/revoke", { login, token });
  if (status === 200 && answer["revoked"] === true) return SIGNED_OUT;
  if (status === 200 || status === 404) return ALREADY_REMOVED;
  throw new Error(notRevoked(app, status));
}

export async function logout(machine: Machine, app: string): Promise<void> {
  const known = readState(machine, app);
  if (known === undefined) {
    machine.print("This computer is not signed in.");
    return;
  }
  const token = await readCredential(machine, known.gitUrl, known.login);
  const outcome = token === undefined ? NO_TOKEN_HERE : await revoke(app, known.login, token);
  await forgetCredential(machine, known.gitUrl, known.login, { unsetHelper: known.setHelper });
  forgetState(machine, app);
  machine.print(outcome);
}

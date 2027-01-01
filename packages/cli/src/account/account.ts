import { readCredential } from "../git/git.ts";
import { login } from "../login/login.ts";
import type { Machine } from "../machine/machine.types.ts";
import { readState } from "../state/state.ts";
import type { SignIn } from "../state/state.types.ts";

export async function signedIn(machine: Machine, app: string): Promise<SignIn> {
  const known = readState(machine, app);
  if (known === undefined) return login(machine, app);
  const token = await readCredential(machine, known.gitUrl, known.login);
  if (token === undefined) return login(machine, app);
  return { gitUrl: known.gitUrl, login: known.login, account: known.account };
}

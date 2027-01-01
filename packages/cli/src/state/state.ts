import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import type { Machine } from "../machine/machine.types.ts";
import { readKnownSignIn, stateFileName, stateFolder } from "./state.helpers.ts";
import type { KnownSignIn } from "./state.types.ts";

const fileOf = (machine: Machine, app: string): string => join(stateFolder(machine), stateFileName(app));

export function readState(machine: Machine, app: string): KnownSignIn | undefined {
  try {
    return readKnownSignIn(JSON.parse(readFileSync(fileOf(machine, app), "utf8")));
  } catch {
    return undefined;
  }
}

// Never the token: git's credential helper keeps that.
export function writeState(machine: Machine, app: string, { gitUrl, login, account, setHelper }: KnownSignIn): void {
  mkdirSync(stateFolder(machine), { recursive: true, mode: 0o700 });
  const kept = JSON.stringify({ gitUrl, login, account, setHelper }, null, 2);
  writeFileSync(fileOf(machine, app), `${kept}\n`, { mode: 0o600 });
}

export function forgetState(machine: Machine, app: string): void {
  rmSync(fileOf(machine, app), { force: true });
}

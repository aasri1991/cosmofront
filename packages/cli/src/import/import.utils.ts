import { realpath } from "node:fs/promises";
import { resolve } from "node:path";

import { QUIET } from "../git/git.constants.ts";
import { type JsonObject, readObject } from "../json/json.ts";
import type { Machine, RunResult } from "../machine/machine.types.ts";

export const gitIn = (machine: Machine, root: string, args: string[], inherit = false): Promise<RunResult> =>
  machine.run("git", args, { cwd: root, env: QUIET, inherit });

export const lastLine = ({ stderr }: RunResult): string => stderr.trim().split("\n").at(-1) ?? "";

// A site is a whole repository: the project is imported from its root.
export async function projectRoot(machine: Machine, folder: string): Promise<string> {
  const given = await realpath(resolve(machine.cwd, folder)).catch(() => undefined);
  if (given === undefined) throw new Error(`${folder} is not a folder of this computer.`);
  const found = await gitIn(machine, given, ["rev-parse", "--show-toplevel"]).catch(() => undefined);
  if (found?.code !== 0) {
    throw new Error(`${given} is not a git repository: run git init there, commit the project, then import it.`);
  }
  const root = await realpath(found.stdout.trim());
  if (root !== given) {
    throw new Error(`${given} is a folder of the repository ${root}: a site is a whole repository, import that one.`);
  }
  return root;
}

export const succeeds = async (machine: Machine, root: string, args: string[]): Promise<boolean> =>
  (await gitIn(machine, root, args)).code === 0;

export async function committedManifest(machine: Machine, root: string): Promise<JsonObject | undefined> {
  const shown = await gitIn(machine, root, ["show", "HEAD:package.json"]);
  if (shown.code !== 0) return undefined;
  try {
    return readObject(JSON.parse(shown.stdout));
  } catch {
    return undefined;
  }
}

export async function committedRootNames(machine: Machine, root: string): Promise<string[]> {
  const listed = await gitIn(machine, root, ["ls-tree", "--name-only", "HEAD"]);
  return listed.stdout.split("\n").filter((name) => name !== "");
}

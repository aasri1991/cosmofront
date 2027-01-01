import { catalog } from "../catalog/catalog.ts";
import { clone } from "../clone/clone.ts";
import { create } from "../create/create.ts";
import { dev } from "../dev/dev.ts";
import { ensureGit } from "../git/git.ts";
import { importProject } from "../import/import.ts";
import { login } from "../login/login.ts";
import { logout } from "../logout/logout.ts";
import { INTERRUPTED_CODE } from "../machine/machine.constants.ts";
import { Interrupted } from "../machine/machine.errors.ts";
import type { Machine } from "../machine/machine.types.ts";
import { USAGE } from "./cli.constants.ts";
import { appAddress, readArguments } from "./cli.helpers.ts";
import type { Command } from "./cli.types.ts";

const COMMANDS: ReadonlyMap<string, Command> = new Map<string, Command>([
  [
    "login",
    async (machine, app) => {
      await login(machine, app);
    },
  ],
  ["create", (machine, app, { args, framework }) => create(machine, app, args[0], framework)],
  ["import", (machine, app, { args, name }) => importProject(machine, app, args[0], name)],
  ["clone", (machine, app, { args }) => clone(machine, app, args[0])],
  ["dev", (machine, app, { extra }) => dev(machine, app, extra)],
  ["logout", (machine, app) => logout(machine, app)],
  ["catalog", (machine, app, { args, type }) => catalog(machine, app, args, type)],
]);

async function runCommandOf(given: string[], machine: Machine): Promise<number> {
  const read = readArguments(given);
  const command = COMMANDS.get(read.command ?? "");
  if (read.help || command === undefined) {
    machine.print(USAGE);
    return read.help ? 0 : 1;
  }
  const app = appAddress(read.app, machine.env);
  await ensureGit(machine);
  return (await command(machine, app, read)) ?? 0;
}

export async function runCli(given: string[], machine: Machine): Promise<number> {
  try {
    return await runCommandOf(given, machine);
  } catch (error) {
    if (error instanceof Interrupted) return INTERRUPTED_CODE;
    machine.printError(error instanceof Error ? error.message : String(error));
    return 1;
  }
}

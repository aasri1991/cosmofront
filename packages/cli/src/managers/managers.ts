import { readdirSync } from "node:fs";
import { resolve } from "node:path";

import type { Machine } from "../machine/machine.types.ts";
import { installCommand, managerOf } from "./managers.helpers.ts";
import type { Manager } from "./managers.types.ts";

export const siteManager = (machine: Machine, folder: string): Manager =>
  managerOf(folder, readdirSync(resolve(machine.cwd, folder)));

// Installed with the site's manager or not at all: another one would write another lockfile.
export async function installPackages(machine: Machine, folder: string, manager: Manager): Promise<void> {
  const present = await machine.run(manager.name, ["--version"]).catch(() => undefined);
  if (present?.code !== 0) {
    throw new Error(
      `${folder} is installed with ${manager.name}, which is not on this computer. Get it (${manager.get}), then run ${installCommand(manager)} in ${folder}.`,
    );
  }
  machine.print(`Installing the site's packages with ${manager.name}, without running their scripts…`);
  const installed = await machine.run(manager.name, manager.install, {
    cwd: resolve(machine.cwd, folder),
    inherit: true,
  });
  if (installed.code !== 0) {
    throw new Error(
      `${manager.name} could not install the packages: run ${installCommand(manager)} in ${folder} once fixed.`,
    );
  }
}

import { existsSync } from "node:fs";
import { join } from "node:path";

import { ask } from "../api/api.ts";
import type { Machine } from "../machine/machine.types.ts";
import { installCommand } from "../managers/managers.helpers.ts";
import { siteManager } from "../managers/managers.ts";
import { heldSite, siteOfFolder, siteRoot } from "../site/site.ts";
import { readSettings } from "./dev.helpers.ts";

// The draft's settings go to the dev script's environment and never touch the disk. The script runs from the site's
// root, whichever of its folders the command is typed in.
export async function dev(machine: Machine, app: string, extra: string[]): Promise<number> {
  const site = await siteOfFolder(machine);
  const root = await siteRoot(machine);
  const manager = siteManager(machine, root);
  if (!existsSync(join(root, "node_modules"))) {
    throw new Error(`The site's packages are not installed: run ${installCommand(manager)} in ${root} first.`);
  }
  const held = await heldSite(machine, app, site);
  const settings = readSettings(app, await ask(app, "/device/env", held));
  machine.print(
    `Running ${site.name}'s draft with ${manager.dev}: its blog, email and stored files are the platform's, through keys that expire.`,
  );
  return machine.runInTerminal(manager.name, manager.runDev(extra), { settings, cwd: root });
}

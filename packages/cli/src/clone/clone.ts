import { existsSync } from "node:fs";
import { resolve } from "node:path";

import { signedIn } from "../account/account.ts";
import { QUIET } from "../git/git.constants.ts";
import type { Machine } from "../machine/machine.types.ts";
import { installPackages, siteManager } from "../managers/managers.ts";
import { DRAFT_BRANCH } from "../settings/settings.constants.ts";
import { TYPED } from "../settings/settings.ts";
import { SIGN_IN_AGAIN } from "../site/site.constants.ts";
import { isSiteName } from "../site/site.helpers.ts";
import { readyLines } from "./clone.helpers.ts";

export const folderTaken = (machine: Machine, site: string): boolean => existsSync(resolve(machine.cwd, site));

// The site's repository on its draft, in a folder of its name, with its packages.
export async function cloneSite(machine: Machine, gitUrl: string, site: string): Promise<void> {
  const cloned = await machine.run("git", ["clone", "--branch", DRAFT_BRANCH, `${gitUrl}/${site}.git`, site], {
    inherit: true,
    env: QUIET,
  });
  if (cloned.code !== 0) {
    throw new Error(`git could not clone ${site}: check that the site is yours, or ${SIGN_IN_AGAIN}.`);
  }
  const manager = siteManager(machine, site);
  await installPackages(machine, site, manager);
  machine.print(readyLines(site, manager).join("\n"));
}

export async function clone(machine: Machine, app: string, site: string | undefined): Promise<void> {
  if (!isSiteName(site)) {
    throw new Error(`Name the site to clone as its address shows it: ${TYPED} clone my-site`);
  }
  if (folderTaken(machine, site)) {
    throw new Error(`A folder named ${site} is already here: run the command from another folder.`);
  }
  const { gitUrl } = await signedIn(machine, app);
  await cloneSite(machine, gitUrl, site);
}

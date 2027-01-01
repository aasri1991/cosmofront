import { realpath } from "node:fs/promises";

import { signedIn } from "../account/account.ts";
import { readCredential } from "../git/git.ts";
import type { Machine } from "../machine/machine.types.ts";
import { CLONE_REMOTE, NOT_A_SITE_FOLDER, SIGN_IN_AGAIN, SITE_REMOTE } from "./site.constants.ts";
import { siteNameIn } from "./site.helpers.ts";
import type { HeldAccount, HeldSite, SiteFolder } from "./site.types.ts";

// The site's folder, wherever in it the command is run.
export async function siteRoot(machine: Machine): Promise<string> {
  const found = await machine.run("git", ["rev-parse", "--show-toplevel"]);
  if (found.code !== 0) throw new Error(NOT_A_SITE_FOLDER);
  return realpath(found.stdout.trim());
}

async function remoteAddress(machine: Machine, remote: string): Promise<string | undefined> {
  const found = await machine.run("git", ["remote", "get-url", remote]);
  const address = found.stdout.trim();
  return found.code === 0 && address !== "" ? address : undefined;
}

export async function siteOfFolder(machine: Machine): Promise<SiteFolder> {
  const remote = (await remoteAddress(machine, SITE_REMOTE)) ?? (await remoteAddress(machine, CLONE_REMOTE));
  if (remote === undefined) throw new Error(NOT_A_SITE_FOLDER);
  const name = siteNameIn(remote);
  if (name === undefined) throw new Error(`${remote} is not the address of a site's repository.`);
  return { remote, name };
}

// The account and the token that proves it, for what is asked of the app in the account's name.
export async function heldAccount(machine: Machine, app: string): Promise<HeldAccount> {
  const { gitUrl, login, account } = await signedIn(machine, app);
  const token = await readCredential(machine, gitUrl, login);
  if (token === undefined) throw new Error(`git holds no token for ${gitUrl}: ${SIGN_IN_AGAIN}.`);
  return { gitUrl, account, login, token };
}

export async function heldSite(machine: Machine, app: string, site: SiteFolder): Promise<HeldSite> {
  const { gitUrl, login, token } = await heldAccount(machine, app);
  if (!site.remote.startsWith(`${gitUrl}/`)) {
    throw new Error(
      `This folder is a clone from ${site.remote}, not from ${app}: run the command with that site's app (--app).`,
    );
  }
  return { login, token, site: site.name };
}

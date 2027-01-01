import type { Machine } from "../machine/machine.types.ts";
import { OWN_HELPER, QUIET } from "./git.constants.ts";
import { credentialLines, helperSetting, hostOf, passwordIn } from "./git.helpers.ts";

export async function ensureGit(machine: Machine): Promise<void> {
  const found = await machine.run("git", ["--version"]).catch(() => undefined);
  if (found?.code !== 0) {
    throw new Error("git is not installed on this computer: install it, then run the command again.");
  }
}

async function helperFor(machine: Machine, gitUrl: string): Promise<string | undefined> {
  const found = await machine.run("git", ["config", "--get-urlmatch", "credential.helper", hostOf(gitUrl)]);
  const helper = found.stdout.trim().split("\n").at(-1);
  return found.code === 0 && helper ? helper : undefined;
}

export async function keepCredential(
  machine: Machine,
  gitUrl: string,
  login: string,
  token: string,
): Promise<{ place: string; setHelper: boolean }> {
  const existing = await helperFor(machine, gitUrl);
  if (existing === undefined) {
    const set = await machine.run("git", ["config", "--global", helperSetting(gitUrl), OWN_HELPER]);
    if (set.code !== 0) throw new Error(`git could not keep the credential: ${set.stderr.trim()}`);
  }
  const kept = await machine.run("git", ["credential", "approve"], {
    input: credentialLines(gitUrl, login, token),
    env: QUIET,
  });
  if (kept.code !== 0) throw new Error(`git could not keep the credential: ${kept.stderr.trim()}`);
  if (existing !== undefined) {
    return { place: `git keeps it with its credential helper (${existing})`, setHelper: false };
  }
  return {
    place: "git keeps it in ~/.git-credentials, readable by your user (git's store helper, set for this host only)",
    setHelper: true,
  };
}

export async function readCredential(machine: Machine, gitUrl: string, login: string): Promise<string | undefined> {
  const found = await machine.run("git", ["credential", "fill"], {
    input: credentialLines(gitUrl, login),
    env: { ...QUIET, GIT_ASKPASS: "", SSH_ASKPASS: "" },
  });
  return found.code === 0 ? passwordIn(found.stdout) : undefined;
}

// The helper goes only when it is still the one this command set: someone may have chosen another since.
async function unsetOwnHelper(machine: Machine, gitUrl: string): Promise<void> {
  const setting = helperSetting(gitUrl);
  const found = await machine.run("git", ["config", "--global", "--get", setting]);
  if (found.code !== 0 || found.stdout.trim() !== OWN_HELPER) return;
  await machine.run("git", ["config", "--global", "--unset", setting]);
}

export async function forgetCredential(
  machine: Machine,
  gitUrl: string,
  login: string,
  { unsetHelper }: { unsetHelper: boolean },
): Promise<void> {
  await machine.run("git", ["credential", "reject"], { input: credentialLines(gitUrl, login), env: QUIET });
  if (unsetHelper) await unsetOwnHelper(machine, gitUrl);
}

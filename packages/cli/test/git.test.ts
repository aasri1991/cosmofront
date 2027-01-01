import { strict as assert } from "node:assert";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { credentialLines, helperSetting, hostOf, passwordIn, sameHost } from "../esm/git/git.helpers.js";
import { ensureGit, forgetCredential, keepCredential, readCredential } from "../esm/git/git.js";
import { testMachine } from "./support/test-machine.ts";

const GIT_URL = "https://git.example.test:8443";

test("a credential is described and read in git's own lines", () => {
  assert.equal(credentialLines(GIT_URL, "ada"), "protocol=https\nhost=git.example.test:8443\nusername=ada\n\n");
  assert.match(credentialLines(GIT_URL, "ada", "a=b"), /\nusername=ada\npassword=a=b\n\n$/);
  assert.equal(passwordIn("protocol=https\npassword=a=b\n"), "a=b");
  assert.equal(passwordIn("password=\n"), undefined);
  assert.equal(passwordIn("username=ada\n"), undefined);
});

test("the helper is set for the host, whatever path the address has", async (context) => {
  assert.equal(hostOf(`${GIT_URL}/sites/`), GIT_URL);
  assert.equal(helperSetting(`${GIT_URL}/sites`), `credential.${GIT_URL}.helper`);
  assert.equal(sameHost(`${GIT_URL}/sites`, GIT_URL), true);
  assert.equal(sameHost("https://git.example.test", GIT_URL), false);

  const { machine, git } = testMachine(context);
  const kept = await keepCredential(machine, `${GIT_URL}/sites`, "ada", "token-1");
  assert.equal(kept.setHelper, true);
  assert.equal(git(machine.cwd, "config", "--global", "--list").trim(), `credential.${GIT_URL}.helper=store`);
  assert.equal(await readCredential(machine, `${GIT_URL}/sites`, "ada"), "token-1");
  await forgetCredential(machine, `${GIT_URL}/sites`, "ada", { unsetHelper: true });
  assert.equal(git(machine.cwd, "config", "--global", "--list"), "");
});

test("git is found, or its absence is said", async (context) => {
  const { machine } = testMachine(context);
  await ensureGit(machine);
  const run = async () => ({ code: 1, stdout: "", stderr: "" });
  await assert.rejects(ensureGit({ ...machine, run }), /^Error: git is not installed on this computer/);
});

test("with no helper, git's store is set for this host only, then taken back", async (context) => {
  const { machine, git } = testMachine(context);
  assert.equal(await readCredential(machine, GIT_URL, "ada"), undefined);

  const kept = await keepCredential(machine, GIT_URL, "ada", "token-1");
  assert.equal(kept.setHelper, true);
  assert.match(kept.place, /^git keeps it in ~\/\.git-credentials/);
  assert.equal(git(machine.cwd, "config", "--global", "--list").trim(), `credential.${GIT_URL}.helper=store`);
  assert.match(readFileSync(join(machine.home, ".git-credentials"), "utf8"), /ada:token-1@git\.example\.test/);

  await forgetCredential(machine, GIT_URL, "ada", { unsetHelper: true });
  assert.equal(readFileSync(join(machine.home, ".git-credentials"), "utf8"), "");
  assert.equal(git(machine.cwd, "config", "--global", "--list"), "");
});

test("with a helper of the developer's, the token goes to it and their settings stay", async (context) => {
  const { machine, git } = testMachine(context);
  const helper = `store --file=${join(machine.home, "own")}`;
  git(machine.cwd, "config", "--global", "credential.helper", helper);
  const before = git(machine.cwd, "config", "--global", "--list");

  const kept = await keepCredential(machine, GIT_URL, "ada", "token-1");
  assert.deepEqual(kept, { place: `git keeps it with its credential helper (${helper})`, setHelper: false });
  assert.equal(await readCredential(machine, GIT_URL, "ada"), "token-1");
  assert.equal(await readCredential(machine, GIT_URL, "grace"), undefined);
  assert.equal(await readCredential(machine, "https://other.test", "ada"), undefined);

  await forgetCredential(machine, GIT_URL, "ada", { unsetHelper: false });
  assert.equal(await readCredential(machine, GIT_URL, "ada"), undefined);
  assert.equal(git(machine.cwd, "config", "--global", "--list"), before);
  assert.equal(existsSync(join(machine.home, ".git-credentials")), false);
});

test("a configuration git cannot write is said with git's own words", async (context) => {
  const { machine } = testMachine(context);
  const env = { GIT_CONFIG_GLOBAL: join(machine.home, "missing", "gitconfig") };
  const run: typeof machine.run = (command, args, options) =>
    machine.run(command, args, { ...options, env: { ...options?.env, ...env } });
  await assert.rejects(
    keepCredential({ ...machine, run }, GIT_URL, "ada", "token-1"),
    /^Error: git could not keep the credential: .+/,
  );
});

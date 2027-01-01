import { strict as assert } from "node:assert";
import { test } from "node:test";

import { keepCredential, readCredential } from "../esm/git/git.js";
import { logout } from "../esm/logout/logout.js";
import { readState, writeState } from "../esm/state/state.js";
import { signIn, testApp } from "./support/test-app.ts";
import { testMachine } from "./support/test-machine.ts";

const SIGNED_OUT = "Signed out: this computer's token is revoked and git no longer holds it.";

test("a computer that is not signed in is told so, and the app is not asked", async (context) => {
  const { machine, printed } = testMachine(context);
  const app = await testApp(context, {});
  await logout(machine, app.address);
  assert.deepEqual([printed, app.calls], [["This computer is not signed in."], []]);
});

test("the token is revoked, and git's credential, its helper and the sign-in are forgotten", async (context) => {
  const computer = testMachine(context);
  const { machine, printed, git } = computer;
  const app = await testApp(context, { "/device/revoke": [{ status: 200, body: { revoked: true } }] });
  await signIn(computer, app);
  assert.equal(await readCredential(machine, app.gitUrl, "ada"), "token-1");

  await logout(machine, app.address);
  assert.deepEqual(app.calls, [{ path: "/device/revoke", body: { login: "ada", token: "token-1" } }]);
  assert.deepEqual(printed, [SIGNED_OUT]);
  assert.equal(readState(machine, app.address), undefined);
  assert.equal(git(machine.cwd, "config", "--global", "--list"), "");
  git(machine.cwd, "config", "--global", "credential.helper", "store");
  assert.equal(await readCredential(machine, app.gitUrl, "ada"), undefined);
});

test("a token the app no longer knows is never said revoked, and is forgotten here all the same", async (context) => {
  for (const answer of [{ status: 200, body: { revoked: false } }, { status: 404 }]) {
    const computer = testMachine(context);
    const app = await testApp(context, { "/device/revoke": [answer] });
    await signIn(computer, app);
    await logout(computer.machine, app.address);
    assert.deepEqual(computer.printed, [
      "Signed out: the platform no longer knew this computer's token, which had been removed already, and git no longer holds it.",
    ]);
    assert.equal(readState(computer.machine, app.address), undefined);
    assert.equal(await readCredential(computer.machine, app.gitUrl, "ada"), undefined);
  }
});

test("a revoke the app does not do stops the command, and the computer keeps its token to try again", async (context) => {
  for (const status of [429, 500, 503]) {
    const computer = testMachine(context);
    const app = await testApp(context, { "/device/revoke": [{ status }] });
    await signIn(computer, app);
    await assert.rejects(logout(computer.machine, app.address), {
      message: `${app.address} did not revoke the token (${String(status)}), which may still be valid: this computer keeps it. Run the command again, or remove the token in the Credentials tab of a site's Developer settings.`,
    });
    assert.deepEqual(computer.printed, []);
    assert.equal(readState(computer.machine, app.address)?.login, "ada");
    assert.equal(await readCredential(computer.machine, app.gitUrl, "ada"), "token-1");
  }
});

test("with no token in git, nothing is said revoked and the app is not asked", async (context) => {
  const { machine, printed } = testMachine(context);
  const app = await testApp(context, {});
  writeState(machine, app.address, { gitUrl: app.gitUrl, login: "ada", account: "account-1", setHelper: false });
  await logout(machine, app.address);
  assert.deepEqual(app.calls, []);
  assert.match(printed[0] ?? "", /^Signed out: git held no token for this computer, so none was revoked\./);
  assert.equal(readState(machine, app.address), undefined);
});

test("a helper chosen since the sign-in is left in place", async (context) => {
  const { machine, git } = testMachine(context);
  const app = await testApp(context, { "/device/revoke": [{ status: 200, body: { revoked: true } }] });
  const { setHelper } = await keepCredential(machine, app.gitUrl, "ada", "token-1");
  writeState(machine, app.address, { gitUrl: app.gitUrl, login: "ada", account: "account-1", setHelper });
  const setting = `credential.${app.gitUrl}.helper`;
  git(machine.cwd, "config", "--global", setting, "cache");
  await logout(machine, app.address);
  assert.equal(git(machine.cwd, "config", "--global", "--list").trim(), `${setting}=cache`);
});

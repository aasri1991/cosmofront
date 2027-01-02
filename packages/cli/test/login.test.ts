import { strict as assert } from "node:assert";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { signedIn } from "../esm/account/account.js";
import { readCredential } from "../esm/git/git.js";
import { FAILED_CHECKS } from "../esm/login/login.constants.js";
import { computerName, readApproval, readRequest } from "../esm/login/login.helpers.js";
import { login } from "../esm/login/login.js";
import { logout } from "../esm/logout/logout.js";
import { stateFileName, stateFolder } from "../esm/state/state.helpers.js";
import { readState } from "../esm/state/state.js";
import { type Answer, CUT, signIn, testApp } from "./support/test-app.ts";
import { testMachine } from "./support/test-machine.ts";

const request = (expiresIn = 60_000) => ({
  code: "AB CD",
  secret: "secret-1",
  interval: 0.01,
  expiresAt: new Date(Date.now() + expiresIn).toISOString(),
});

const approved = (address: string): Answer => ({
  status: 200,
  body: {
    state: "approved",
    gitUrl: address,
    login: "ada",
    token: "token-2",
    account: { id: "account-1", name: "Ada", email: "ada@example.test" },
  },
});

const SIGNED_IN = { login: "ada", account: "account-1" };

const PENDING: Answer = { status: 200, body: { state: "pending" } };

test("the computer is named without .local, within 60 characters", () => {
  assert.equal(computerName("studio.LOCAL"), "studio");
  assert.equal(computerName("a".repeat(80)).length, 60);
  assert.equal(computerName(""), "Computer");
});

test("an answer that lacks a field is no answer", () => {
  assert.equal(readRequest({ ...request(), interval: "2" }), undefined);
  assert.equal(readRequest({}), undefined);
  const person = { id: "f", name: "d", email: "e" };
  assert.equal(readApproval({ gitUrl: "a", login: "b", token: "c" }), undefined);
  assert.equal(readApproval({ gitUrl: "a", login: "b", account: person }), undefined);
  assert.equal(readApproval({ gitUrl: "a", login: "b", token: "c", account: { name: "d", email: "e" } }), undefined);
  assert.deepEqual(readApproval({ gitUrl: "a", login: "b", token: "c", account: person }), {
    gitUrl: "a",
    login: "b",
    token: "c",
    account: "f",
    person: { name: "d", email: "e" },
  });
});

test("a sign-in opens the page, waits for the approval and gives git the token", async (context) => {
  const { machine, printed, opened } = testMachine(context);
  const app = await testApp(context, {
    "/device/requests": [{ status: 201, body: request() }],
    "/device/requests/poll": (address) => [PENDING, PENDING, approved(address)],
  });
  const page = `${app.address}/device?code=AB%20CD`;

  assert.deepEqual(await login(machine, app.address), { gitUrl: app.gitUrl, ...SIGNED_IN });
  assert.deepEqual(opened, [page]);
  assert.deepEqual(printed.slice(0, 4), [
    "Code: AB CD",
    'Approve "studio" in your browser, signed in to your Cosmofront account:',
    `  ${page}`,
    "Waiting for the approval…",
  ]);
  assert.match(printed[4] ?? "", /^Signed in as Ada <ada@example\.test>\. git keeps it in .+\.$/);
  assert.deepEqual(app.calls[0], { path: "/device/requests", body: { computer: "studio" } });
  assert.equal(app.calls.length, 4);
  assert.deepEqual(app.calls[1]?.body, { code: "AB CD", secret: "secret-1" });
  assert.equal(await readCredential(machine, app.gitUrl, "ada"), "token-2");
  assert.deepEqual(readState(machine, app.address), { gitUrl: app.gitUrl, ...SIGNED_IN, setHelper: true });
});

test("a second sign-in still knows the helper is this command's, and the sign-out takes it back", async (context) => {
  const { machine, git } = testMachine(context);
  const app = await testApp(context, {
    "/device/requests": [{ status: 201, body: request() }],
    "/device/requests/poll": (address) => [approved(address)],
    "/device/revoke": [{ status: 200, body: { revoked: true } }],
  });
  await login(machine, app.address);
  await login(machine, app.address);
  assert.equal(readState(machine, app.address)?.setHelper, true);
  await logout(machine, app.address);
  assert.equal(git(machine.cwd, "config", "--global", "--list"), "");
});

test("asked to slow down, the wait goes on one second slower", async (context) => {
  const { machine } = testMachine(context);
  const app = await testApp(context, {
    "/device/requests": [{ status: 201, body: request() }],
    "/device/requests/poll": (address) => [{ status: 429 }, approved(address)],
  });
  const start = Date.now();
  await login(machine, app.address);
  assert.ok(Date.now() - start >= 1000);
});

test("a check that gets no answer is made again, and the sign-in goes on", async (context) => {
  const { machine, printed } = testMachine(context);
  const app = await testApp(context, {
    "/device/requests": [{ status: 201, body: request() }],
    "/device/requests/poll": (address) => [PENDING, CUT, { status: 503 }, PENDING, CUT, approved(address)],
  });
  assert.deepEqual(await login(machine, app.address), { gitUrl: app.gitUrl, ...SIGNED_IN });
  assert.equal(app.calls.length, 7);
  const told = printed.filter((line) => line === `${app.address} did not answer. Still waiting…`);
  assert.equal(told.length, 2);
  assert.equal(await readCredential(machine, app.gitUrl, "ada"), "token-2");
});

test("an app that stays away ends the sign-in with the reason, after a few slower checks", async (context) => {
  const { machine } = testMachine(context);
  const app = await testApp(context, {
    "/device/requests": [{ status: 201, body: request() }],
    "/device/requests/poll": [CUT],
  });
  const start = Date.now();
  await assert.rejects(login(machine, app.address), {
    message: `${app.address} could not be reached. Check your connection, then run the command again.`,
  });
  assert.equal(app.calls.length, 1 + FAILED_CHECKS + 1);
  // Each wait is twice the last: 10 ms, then 20, 40, 80, 160 and 320.
  assert.ok(Date.now() - start >= 630);
  assert.equal(readState(machine, app.address), undefined);
});

test("a request that ends without a token says why and keeps nothing", async (context) => {
  const endings: [Answer, RegExp][] = [
    [{ status: 200, body: { state: "refused" } }, /refused in the browser/],
    [{ status: 200, body: { state: "expired" } }, /expired before it was approved/],
    [{ status: 200, body: { state: "limit" } }, /as many git tokens as it may/],
    [{ status: 200, body: { state: "unknown" } }, /no longer known/],
    [{ status: 200, body: { state: "constructor" } }, /no longer known/],
    [{ status: 200, text: "null" }, /no longer known/],
    [{ status: 404 }, /no longer known/],
    [{ status: 500 }, /refused the request \(500\)\. Run the command again\.$/],
    [{ status: 200, body: { state: "approved" } }, /refused the request \(200\)/],
  ];
  for (const [answer, message] of endings) {
    const { machine } = testMachine(context);
    const app = await testApp(context, {
      "/device/requests": [{ status: 201, body: request() }],
      "/device/requests/poll": [answer],
    });
    await assert.rejects(login(machine, app.address), message);
    assert.equal(readState(machine, app.address), undefined);
  }
});

test("a request nobody decides expires", async (context) => {
  const { machine } = testMachine(context);
  const app = await testApp(context, {
    "/device/requests": [{ status: 201, body: request(100) }],
    "/device/requests/poll": [PENDING],
  });
  await assert.rejects(login(machine, app.address), /expired before it was approved/);
});

test("a sign-in the app does not start is said, and no browser opens", async (context) => {
  for (const answer of [{ status: 503 }, { status: 201, body: {} }]) {
    const { machine, opened } = testMachine(context);
    const app = await testApp(context, { "/device/requests": [answer] });
    await assert.rejects(login(machine, app.address), {
      message: `${app.address} could not start a sign-in (${String(answer.status)}). Try again in a moment.`,
    });
    assert.deepEqual(opened, []);
  }
});

test("a computer already signed in is not asked again, unless git lost its token", async (context) => {
  const computer = testMachine(context);
  const app = await testApp(context, {
    "/device/requests": [{ status: 201, body: request() }],
    "/device/requests/poll": (address) => [approved(address)],
  });
  await signIn(computer, app);
  assert.deepEqual(await signedIn(computer.machine, app.address), { gitUrl: app.gitUrl, ...SIGNED_IN });
  assert.equal(app.calls.length, 0);

  computer.git(computer.machine.cwd, "config", "--global", "--unset-all", `credential.${app.gitUrl}.helper`);
  await signedIn(computer.machine, app.address);
  assert.equal(app.calls.length, 2);
});

test("a sign-in kept without its account is asked again", async (context) => {
  const computer = testMachine(context);
  const app = await testApp(context, {
    "/device/requests": [{ status: 201, body: request() }],
    "/device/requests/poll": (address) => [approved(address)],
  });
  await signIn(computer, app);
  const file = join(stateFolder(computer.machine), stateFileName(app.address));
  writeFileSync(file, JSON.stringify({ gitUrl: app.gitUrl, login: "ada", setHelper: true }));
  assert.equal((await signedIn(computer.machine, app.address)).account, "account-1");
  assert.equal(app.calls.length, 2);
});

import { strict as assert } from "node:assert";
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { readSettings } from "../esm/dev/dev.helpers.js";
import { dev } from "../esm/dev/dev.js";
import { signIn, siteFolder, testApp } from "./support/test-app.ts";
import { testMachine, writeFiles } from "./support/test-machine.ts";

const APP = "https://a.test";

test("the settings are the app's, as text", () => {
  assert.deepEqual(readSettings(APP, { status: 200, answer: { env: { KEY: "a", PORT: 3 } } }), { KEY: "a", PORT: "3" });
});

test("settings the app refuses are said by its code", () => {
  const refusal = (status: number, message: RegExp) =>
    assert.throws(() => readSettings(APP, { status, answer: {} }), message);
  refusal(404, /^Error: This site is not one of yours, .+ npx cosmofront login\.$/);
  refusal(429, /^Error: Too many starts in a row/);
  refusal(503, /^Error: Developer access is not open on this app for now\.$/);
  refusal(500, /^Error: https:\/\/a\.test did not give the site's settings \(500\)/);
  refusal(200, /did not give the site's settings \(200\)/);
});

test("the site's own dev script gets the draft's settings, and nothing is written", async (context) => {
  const computer = testMachine(context);
  const { machine, printed, inTerminal } = computer;
  const app = await testApp(context, { "/device/env": [{ status: 200, body: { env: { KEY: "a" } } }] });
  await signIn(computer, app);
  siteFolder(computer, app);
  writeFiles(machine.cwd, { "pnpm-lock.yaml": "", "node_modules/.keep": "" });
  const before = readdirSync(machine.cwd);

  assert.equal(await dev(machine, app.address, ["--port", "3000"]), 7);
  assert.deepEqual(app.calls, [{ path: "/device/env", body: { login: "ada", token: "token-1", site: "my-site" } }]);
  assert.deepEqual(inTerminal, [
    { command: "pnpm", args: ["run", "dev", "--port", "3000"], settings: { KEY: "a" }, cwd: machine.cwd },
  ]);
  assert.match(printed[0] ?? "", /^Running my-site's draft with pnpm dev:/);
  assert.deepEqual(readdirSync(machine.cwd), before);
});

test("without its packages the site is not run, and the command to install them is given", async (context) => {
  const computer = testMachine(context);
  const app = await testApp(context, {});
  siteFolder(computer, app);
  writeFiles(computer.machine.cwd, { "package-lock.json": "{}" });
  await assert.rejects(dev(computer.machine, app.address, []), {
    message: `The site's packages are not installed: run npm ci --ignore-scripts in ${computer.machine.cwd} first.`,
  });
  assert.deepEqual([app.calls, computer.inTerminal], [[], []]);
});

test("typed in one of the site's folders, the dev script still runs from the site's root", async (context) => {
  const computer = testMachine(context);
  const root = computer.machine.cwd;
  const app = await testApp(context, { "/device/env": [{ status: 200, body: { env: {} } }] });
  await signIn(computer, app);
  siteFolder(computer, app);
  writeFiles(root, { "bun.lock": "", "node_modules/.keep": "", "src/app/page.tsx": "" });
  const cwd = join(root, "src", "app");
  const run: typeof computer.machine.run = (command, args, options) =>
    computer.machine.run(command, args, { cwd, ...options });

  assert.equal(await dev({ ...computer.machine, cwd, run }, app.address, []), 7);
  assert.deepEqual(computer.inTerminal, [{ command: "bun", args: ["run", "dev"], settings: {}, cwd: root }]);
});

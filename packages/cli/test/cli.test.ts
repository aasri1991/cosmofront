import { strict as assert } from "node:assert";
import { test } from "node:test";

import { USAGE } from "../esm/cli/cli.constants.js";
import { appAddress, readArguments } from "../esm/cli/cli.helpers.js";
import { runCli } from "../esm/cli/cli.js";
import { Interrupted } from "../esm/machine/machine.errors.js";
import { signIn, siteFolder, testApp } from "./support/test-app.ts";
import { testMachine, writeFiles } from "./support/test-machine.ts";

test("the arguments are read, and what follows -- is left to the dev script", () => {
  assert.deepEqual(readArguments(["dev", "--app", "https://a.test", "--", "--port", "3000", "--", "--app"]), {
    command: "dev",
    args: [],
    extra: ["--port", "3000", "--", "--app"],
    app: "https://a.test",
    type: undefined,
    framework: undefined,
    name: undefined,
    help: false,
  });
  const made = readArguments(["create", "My site", "--framework", "astro"]);
  assert.deepEqual([made.command, made.args, made.framework], ["create", ["My site"], "astro"]);
  const brought = readArguments(["import", "../old", "--name", "New site"]);
  assert.deepEqual([brought.command, brought.args, brought.name], ["import", ["../old"], "New site"]);
  const search = readArguments(["catalog", "search", "--type", "hero", "bold", "opener"]);
  assert.deepEqual([search.command, search.args, search.type], ["catalog", ["search", "bold", "opener"], "hero"]);
  assert.equal(readArguments(["-h"]).help, true);
  assert.equal(readArguments([]).command, undefined);
  assert.throws(() => readArguments(["login", "--other"]), /--other/);
});

test("the app is the option, else the variable, else the default", () => {
  const env = { COSMOFRONT_APP: "https://variable.test/" };
  assert.equal(appAddress("https://option.test//", env), "https://option.test");
  assert.equal(appAddress(undefined, env), "https://variable.test");
  assert.equal(appAddress(undefined, {}), "https://cosmofront.com");
  assert.equal(appAddress("http://localhost:3000", {}), "http://localhost:3000");
  for (const given of ["option.test", "localhost:3000", "ftp://option.test", ""]) {
    assert.throws(() => appAddress(given, {}), {
      message: `${given} is not an address: write it whole, as https://cosmofront.com is.`,
    });
  }
});

test("the usage names the package and the default address", () => {
  assert.match(USAGE, /^Usage: npx cosmofront <command>/);
  assert.match(USAGE, /\(https:\/\/cosmofront\.com by default\)\.$/);
});

test("the usage is printed for --help, for no command and for an unknown one", async (context) => {
  for (const [given, code] of [
    [["--help"], 0],
    [["login", "-h"], 0],
    [[], 1],
    [["constructor"], 1],
  ] as const) {
    const { machine, printed } = testMachine(context);
    assert.equal(await runCli([...given], machine), code);
    assert.deepEqual(printed, [USAGE]);
  }
});

test("a failure is one line on the error output and a code of 1", async (context) => {
  const { machine, printed, errors } = testMachine(context);
  assert.equal(await runCli(["login", "--app", "nowhere"], machine), 1);
  assert.deepEqual(
    [printed, errors],
    [[], ["nowhere is not an address: write it whole, as https://cosmofront.com is."]],
  );
});

test("a question stopped with Ctrl+C ends the command without a word, as a stopped one", async (context) => {
  const { machine, printed, errors } = testMachine(context);
  const askLine = () => Promise.reject(new Interrupted());
  assert.equal(await runCli(["create"], { ...machine, interactive: true, askLine }), 130);
  assert.deepEqual([printed, errors], [[], []]);
});

test("without git, no command starts", async (context) => {
  const { machine, errors } = testMachine(context);
  const run = () => Promise.reject(new Error("ENOENT"));
  assert.equal(await runCli(["logout"], { ...machine, run }), 1);
  assert.deepEqual(errors, ["git is not installed on this computer: install it, then run the command again."]);
});

test("each command is reached by its name, with its own arguments and exit code", async (context) => {
  const computer = testMachine(context);
  const app = await testApp(context, {
    "/device/env": [{ status: 200, body: { env: { KEY: "a" } } }],
    "/device/requests": [{ status: 503 }],
    "/device/revoke": [{ status: 200, body: { revoked: true } }],
  });
  await signIn(computer, app);
  siteFolder(computer, app);
  writeFiles(computer.machine.cwd, { "package-lock.json": "{}", "node_modules/.keep": "" });
  const at = ["--app", app.address];

  assert.equal(await runCli(["dev", ...at, "--", "--port", "3000"], computer.machine), 7);
  assert.deepEqual(computer.inTerminal[0]?.args, ["run", "dev", "--", "--port", "3000"]);
  assert.equal(await runCli(["clone", "Not a site", ...at], computer.machine), 1);
  assert.match(computer.errors.at(-1) ?? "", /^Name the site to clone/);
  assert.equal(await runCli(["create", "My site", "--framework", "vue", ...at], computer.machine), 1);
  assert.match(computer.errors.at(-1) ?? "", /^vue is not a framework a site starts with/);
  assert.equal(await runCli(["import", "nowhere", ...at], computer.machine), 1);
  assert.equal(computer.errors.at(-1), "nowhere is not a folder of this computer.");
  assert.equal(await runCli(["catalog", ...at], computer.machine), 1);
  assert.match(computer.errors.at(-1) ?? "", /^Usage: npx cosmofront catalog search/);
  assert.equal(await runCli(["logout", ...at], computer.machine), 0);
  assert.equal(await runCli(["login", ...at], computer.machine), 1);
  assert.match(computer.errors.at(-1) ?? "", /could not start a sign-in \(503\)/);
});

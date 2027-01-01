import { strict as assert } from "node:assert";
import { chmodSync, existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { setTimeout as sleep } from "node:timers/promises";

import { batchArgument, browserCommand, needsShell, startOf } from "../esm/machine/machine.helpers.js";
import { machineIn } from "../esm/machine/machine.js";
import { temporaryFolder, writeFiles } from "./support/test-machine.ts";

const NODE = process.execPath;

const at = (cwd: string, env: Record<string, string> = {}) =>
  machineIn({ cwd, env, platform: "linux", home: cwd, hostname: "studio", interactive: false });

test("only npm and pnpm on Windows need a shell", () => {
  assert.equal(needsShell("win32", "npm"), true);
  assert.equal(needsShell("win32", "pnpm"), true);
  assert.equal(needsShell("win32", "bun"), false);
  assert.equal(needsShell("win32", "git"), false);
  assert.equal(needsShell("darwin", "npm"), false);
});

test("what goes through cmd.exe is written so that it starts one command and nothing else", () => {
  assert.deepEqual(startOf("linux", "npm", ["run", "dev", "--", "a & b"]), {
    command: "npm",
    args: ["run", "dev", "--", "a & b"],
    shell: false,
  });
  assert.deepEqual(startOf("win32", "bun", ["run", "dev", "a & b"]), {
    command: "bun",
    args: ["run", "dev", "a & b"],
    shell: false,
  });
  assert.deepEqual(startOf("win32", "pnpm", ["run", "dev"]), {
    command: 'pnpm ^^^"run^^^" ^^^"dev^^^"',
    args: [],
    shell: true,
  });
  // Quoted for the program, then each special character escaped for the two readings of a batch file's line.
  assert.equal(batchArgument("--port"), '^^^"--port^^^"');
  assert.equal(batchArgument("a b"), '^^^"a^^^ b^^^"');
  assert.equal(batchArgument("a&calc"), '^^^"a^^^&calc^^^"');
  assert.equal(batchArgument("%PATH%"), '^^^"^^^%PATH^^^%^^^"');
  assert.equal(batchArgument('say "hi"'), '^^^"say^^^ \\^^^"hi\\^^^"^^^"');
  assert.equal(batchArgument("C:\\dir\\"), '^^^"C:\\dir\\\\^^^"');
  const line = startOf("win32", "npm", ["run", "dev", "--", "x & del /q *", "| more", "^"]).command;
  // Once every escaped character is taken out, nothing cmd.exe reads as more than itself is left but the spaces
  // between the arguments.
  assert.equal(line.replaceAll(/\^\^\^./g, ""), "npm run dev -- xdel/q more ");
});

test("each system has its own command to open the browser", () => {
  const url = "https://a.test/device?code=A&b=1";
  assert.deepEqual(browserCommand("darwin", url), { command: "open", args: [url] });
  assert.deepEqual(browserCommand("linux", url), { command: "xdg-open", args: [url] });
  assert.deepEqual(browserCommand("win32", url), {
    command: "cmd",
    args: ["/c", "start", "", "https://a.test/device?code=A^&b=1"],
  });
});

test("a command gives its code and what it printed, from its input, folder and environment", async (context) => {
  const folder = temporaryFolder(context);
  const script = `let read = ""; process.stdin.on("data", (chunk) => { read += chunk; }).on("end", () => {
    console.log([read, process.cwd(), process.env.A, process.env.B].join("|")); console.error("oops"); process.exit(3); });`;
  const ran = await at("/", { A: "machine", B: "machine" }).run(NODE, ["-e", script], {
    input: "hello",
    cwd: folder,
    env: { B: "option" },
  });
  assert.deepEqual(ran, { code: 3, stdout: `hello|${folder}|machine|option\n`, stderr: "oops\n" });
});

test("a command that does not exist is a failure, with or without the terminal", async (context) => {
  const machine = at(temporaryFolder(context), { PATH: "" });
  await assert.rejects(machine.run("not-a-command", [], { input: "a" }), /ENOENT/);
  const before = process.listenerCount("SIGINT");
  await assert.rejects(machine.runInTerminal("not-a-command", [], { settings: {} }), /ENOENT/);
  assert.equal(process.listenerCount("SIGINT"), before);
});

test("a command in the terminal gets the settings, and its code or its signal is returned", async (context) => {
  const machine = at(temporaryFolder(context), { CODE: "1" });
  const before = process.listenerCount("SIGINT");
  assert.equal(
    await machine.runInTerminal(NODE, ["-e", "process.exit(Number(process.env.CODE))"], { settings: { CODE: "5" } }),
    5,
  );
  assert.equal(
    await machine.runInTerminal(NODE, ["-e", "process.kill(process.pid, 'SIGTERM')"], { settings: {} }),
    143,
  );
  const inside = temporaryFolder(context);
  const printsFolder = ["-e", `process.exit(process.cwd() === ${JSON.stringify(inside)} ? 4 : 1)`];
  assert.equal(await machine.runInTerminal(NODE, printsFolder, { settings: {}, cwd: inside }), 4);
  assert.equal(process.listenerCount("SIGINT"), before);
});

test("a question is written to the terminal and its answer read from it, without the spaces around", async () => {
  const asking = `import(${JSON.stringify(new URL("../esm/machine/machine.utils.js", import.meta.url).href)})
    .then(({ askInTerminal }) => askInTerminal("Site name: ")).then((answer) => console.log("[" + answer + "]"));`;
  const ran = await at(process.cwd(), { PATH: process.env["PATH"] ?? "" }).run(NODE, ["-e", asking], {
    input: "  My site  \n",
  });
  assert.deepEqual([ran.code, ran.stdout], [0, "Site name: [My site]\n"]);
});

test("the browser's command gets the address, and a computer without one is no failure", async (context) => {
  const folder = temporaryFolder(context);
  writeFiles(folder, { "xdg-open": `#!/bin/sh\nprintf %s "$1" > "${folder}/opened"\n` });
  chmodSync(join(folder, "xdg-open"), 0o755);
  at(folder, { PATH: folder }).openBrowser("https://a.test/device?code=A");
  for (let tries = 0; tries < 100 && !existsSync(join(folder, "opened")); tries += 1) await sleep(20);
  await sleep(20);
  assert.equal(readFileSync(join(folder, "opened"), "utf8"), "https://a.test/device?code=A");

  at(folder, { PATH: join(folder, "empty") }).openBrowser("https://a.test");
  await sleep(50);
});

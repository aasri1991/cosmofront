import { strict as assert } from "node:assert";
import { join } from "node:path";
import { test } from "node:test";

import { MANAGERS } from "../esm/managers/managers.constants.js";
import { installCommand, managerOf, runnerOf } from "../esm/managers/managers.helpers.js";
import { installPackages, siteManager } from "../esm/managers/managers.js";
import { testMachine, writeFiles } from "./support/test-machine.ts";

test("the lockfile names the manager, how it installs and how it runs the dev script", () => {
  const expected = [
    ["pnpm-lock.yaml", "pnpm install --frozen-lockfile --ignore-scripts", ["run", "dev", "--port", "3"]],
    ["package-lock.json", "npm ci --ignore-scripts", ["run", "dev", "--", "--port", "3"]],
    ["bun.lock", "bun install --frozen-lockfile --ignore-scripts", ["run", "dev", "--port", "3"]],
  ] as const;
  for (const [lockfile, install, runDev] of expected) {
    const manager = managerOf("my-site", ["package.json", lockfile]);
    assert.equal(installCommand(manager), install);
    assert.deepEqual(manager.runDev(["--port", "3"]), runDev);
    assert.deepEqual(manager.runDev([]), ["run", "dev"]);
  }
});

// The platform installs a site by the same list: a lockfile added or removed here changes there too.
test("a site's lockfile is one of three, each naming its manager", () => {
  assert.deepEqual(
    MANAGERS.map(({ lockfile, name }) => [lockfile, name]),
    [
      ["pnpm-lock.yaml", "pnpm"],
      ["package-lock.json", "npm"],
      ["bun.lock", "bun"],
    ],
  );
});

test("the manager that started the command is the one its hints name", () => {
  assert.equal(runnerOf("npm/11.20.0 node/v26.13.1 darwin arm64 workspaces/false"), "npx");
  assert.equal(runnerOf("pnpm/12.23.0 npm/? node/v26.13.1 darwin arm64"), "pnpm dlx");
  assert.equal(runnerOf("bun/1.4.5 npm/? node/v26.13.1 darwin arm64"), "bunx");
  for (const unknown of [undefined, "", "yarn/4.1.1 npm/? node/v26.13.1", "npmx/1"]) {
    assert.equal(runnerOf(unknown), "npx");
  }
});

test("a folder with no lockfile, or two, has no manager", () => {
  assert.throws(() => managerOf("my-site", ["package.json"]), {
    message: "my-site holds no lockfile: the site's packages cannot be installed until it holds exactly one.",
  });
  assert.throws(() => managerOf("my-site", ["bun.lock", "pnpm-lock.yaml"]), /holds pnpm-lock\.yaml and bun\.lock:/);
});

test("the packages are installed in the site's folder by its own manager", async (context) => {
  const { machine, started, printed } = testMachine(context);
  writeFiles(machine.cwd, { "my-site/pnpm-lock.yaml": "" });
  await installPackages(machine, "my-site", siteManager(machine, "my-site"));
  assert.deepEqual(started, [
    { command: "pnpm", args: ["--version"], options: {} },
    {
      command: "pnpm",
      args: ["install", "--frozen-lockfile", "--ignore-scripts"],
      options: { cwd: join(machine.cwd, "my-site"), inherit: true },
    },
  ]);
  assert.deepEqual(printed, ["Installing the site's packages with pnpm, without running their scripts…"]);
});

test("a manager that is absent or that fails is said, and no other one is tried", async (context) => {
  const failed = { code: 1, stdout: "", stderr: "" };
  const manager = managerOf("my-site", ["bun.lock"]);
  const absent = testMachine(context, { "bun --version": failed });
  await assert.rejects(installPackages(absent.machine, "my-site", manager), {
    message:
      "my-site is installed with bun, which is not on this computer. Get it (see https://bun.sh/docs/installation), then run bun install --frozen-lockfile --ignore-scripts in my-site.",
  });
  assert.equal(absent.started.length, 1);
  const failing = testMachine(context, { "bun install --frozen-lockfile --ignore-scripts": failed });
  await assert.rejects(installPackages(failing.machine, "my-site", manager), {
    message:
      "bun could not install the packages: run bun install --frozen-lockfile --ignore-scripts in my-site once fixed.",
  });
});

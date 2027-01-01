import { strict as assert } from "node:assert";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import type { TestContext } from "node:test";

import { machineIn } from "../../esm/machine/machine.js";
import type { Machine, RunOptions, RunResult } from "../../esm/machine/machine.types.js";

export type Started = { command: string; args: string[]; options: RunOptions };

export type TestMachine = {
  machine: Machine;
  printed: string[];
  errors: string[];
  opened: string[];
  started: Started[];
  inTerminal: { command: string; args: string[]; settings: Record<string, string>; cwd: string | undefined }[];
  asked: string[];
  git: (cwd: string, ...args: string[]) => string;
};

export function writeFiles(root: string, files: Record<string, string>): void {
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), content);
  }
}

export function temporaryFolder(context: TestContext): string {
  const folder = realpathSync(mkdtempSync(join(tmpdir(), "cosmofront-cli-")));
  context.after(() => rmSync(folder, { recursive: true, force: true }));
  return folder;
}

// A computer of its own: git is the real one, but its home, its configuration and its credentials are in a temporary
// folder; every other command, the browser and the terminal are recorded and never started. With `typed`, someone is
// at the terminal and answers each question with the next line.
export function testMachine(
  context: TestContext,
  answers: Record<string, RunResult> = {},
  typed?: string[],
): TestMachine {
  const home = temporaryFolder(context);
  const cwd = join(home, "work");
  mkdirSync(cwd);
  const env = {
    PATH: process.env["PATH"] ?? "",
    HOME: home,
    XDG_CONFIG_HOME: join(home, "config"),
    GIT_CONFIG_GLOBAL: join(home, "gitconfig"),
    GIT_CONFIG_NOSYSTEM: "1",
    GIT_CEILING_DIRECTORIES: home,
  };
  const git = (folder: string, ...args: string[]) =>
    execFileSync("git", args, { cwd: folder, env, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  assert.equal(git(cwd, "config", "--list"), "", "git must read no configuration of the real computer");

  const real = machineIn({
    cwd,
    env,
    platform: "linux",
    home,
    hostname: "studio.local",
    interactive: typed !== undefined,
  });
  const printed: string[] = [];
  const errors: string[] = [];
  const opened: string[] = [];
  const started: Started[] = [];
  const inTerminal: TestMachine["inTerminal"] = [];
  const asked: string[] = [];
  const lines = [...(typed ?? [])];
  const machine: Machine = {
    ...real,
    run: async (command, args, options = {}) => {
      if (command === "git") return real.run(command, args, { ...options, inherit: false });
      started.push({ command, args, options });
      return answers[[command, ...args].join(" ")] ?? { code: 0, stdout: "", stderr: "" };
    },
    runInTerminal: async (command, args, { settings, cwd: folder }) => {
      inTerminal.push({ command, args, settings, cwd: folder });
      return 7;
    },
    askLine: async (question) => {
      asked.push(question);
      const line = lines.shift();
      assert.ok(line !== undefined, `nothing is typed for "${question}"`);
      return line;
    },
    openBrowser: (url) => {
      opened.push(url);
    },
    print: (text) => {
      printed.push(text);
    },
    printError: (text) => {
      errors.push(text);
    },
  };
  return { machine, printed, errors, opened, started, inTerminal, asked, git };
}

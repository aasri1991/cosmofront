import { spawn } from "node:child_process";
import { constants } from "node:os";
import { createInterface } from "node:readline/promises";

import { FORWARDED_SIGNALS } from "./machine.constants.ts";
import { Interrupted } from "./machine.errors.ts";
import { browserCommand, startOf } from "./machine.helpers.ts";
import type { RunOptions, RunResult, Surroundings, TerminalRun } from "./machine.types.ts";

export function runCommand(
  { cwd, env, platform }: Surroundings,
  command: string,
  args: string[],
  options: RunOptions = {},
): Promise<RunResult> {
  return new Promise((resolve, reject) => {
    const start = startOf(platform, command, args);
    const child = spawn(start.command, start.args, {
      cwd: options.cwd ?? cwd,
      env: { ...env, ...options.env },
      stdio: options.inherit === true ? "inherit" : "pipe",
      shell: start.shell,
    });
    let stdout = "";
    let stderr = "";
    child.stdout?.on("data", (chunk) => {
      stdout += String(chunk);
    });
    child.stderr?.on("data", (chunk) => {
      stderr += String(chunk);
    });
    child.on("error", reject);
    child.on("close", (code) => {
      resolve({ code: code ?? 1, stdout, stderr });
    });
    // A command that never started reads nothing: its spawn error says why, the closed input must not crash.
    child.stdin?.on("error", () => undefined);
    child.stdin?.end(options.input ?? "");
  });
}

export function runCommandInTerminal(
  { cwd, env, platform }: Surroundings,
  command: string,
  args: string[],
  run: TerminalRun,
): Promise<number> {
  return new Promise((resolve, reject) => {
    const start = startOf(platform, command, args);
    const child = spawn(start.command, start.args, {
      cwd: run.cwd ?? cwd,
      env: { ...env, ...run.settings },
      stdio: "inherit",
      shell: start.shell,
    });
    // The terminal's Ctrl-C reaches the child too: this process waits for it to stop rather than dying first.
    const forward = (signal: NodeJS.Signals) => {
      child.kill(signal);
    };
    const stopForwarding = () => {
      for (const name of FORWARDED_SIGNALS) process.off(name, forward);
    };
    for (const name of FORWARDED_SIGNALS) process.on(name, forward);
    child.on("error", (error) => {
      stopForwarding();
      reject(error);
    });
    child.on("exit", (code, signal) => {
      stopForwarding();
      resolve(code ?? (signal === null ? 1 : 128 + constants.signals[signal]));
    });
  });
}

export async function askInTerminal(question: string): Promise<string> {
  const lines = createInterface({ input: process.stdin, output: process.stdout });
  const interrupted = new AbortController();
  // Without this, Ctrl+C only pauses the question and the command ends as if it had succeeded.
  lines.on("SIGINT", () => {
    interrupted.abort();
  });
  try {
    return (await lines.question(question, { signal: interrupted.signal })).trim();
  } catch (error) {
    if (interrupted.signal.aborted) throw new Interrupted();
    throw error;
  } finally {
    lines.close();
  }
}

export function openInBrowser({ env, platform }: Surroundings, url: string): void {
  const { command, args } = browserCommand(platform, url);
  try {
    const child = spawn(command, args, { env, stdio: "ignore", detached: true });
    child.on("error", () => undefined);
    child.unref();
  } catch {
    // No browser here: the printed address is enough.
  }
}

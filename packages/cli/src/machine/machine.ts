import { homedir, hostname } from "node:os";

import type { Machine, Surroundings } from "./machine.types.ts";
import { askInTerminal, openInBrowser, runCommand, runCommandInTerminal } from "./machine.utils.ts";

export const machineIn = (surroundings: Surroundings): Machine => ({
  ...surroundings,
  run: (command, args, options) => runCommand(surroundings, command, args, options),
  runInTerminal: (command, args, run) => runCommandInTerminal(surroundings, command, args, run),
  askLine: askInTerminal,
  openBrowser: (url) => openInBrowser(surroundings, url),
  print: (text) => console.log(text),
  printError: (text) => console.error(text),
});

export const thisMachine = (): Machine =>
  machineIn({
    cwd: process.cwd(),
    env: process.env,
    platform: process.platform,
    home: homedir(),
    hostname: hostname(),
    interactive: process.stdin.isTTY === true && process.stdout.isTTY === true,
  });

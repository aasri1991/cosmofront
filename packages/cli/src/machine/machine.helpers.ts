import { CMD_SPECIAL } from "./machine.constants.ts";
import type { Start } from "./machine.types.ts";

// npm and pnpm are batch files on Windows, which only cmd.exe can start.
export const needsShell = (platform: NodeJS.Platform, command: string): boolean =>
  platform === "win32" && (command === "npm" || command === "pnpm");

// One argument as the program must receive it, through cmd.exe and through the batch file, each of which reads the
// line again: quoted for the program, then every special character escaped once per reading.
export function batchArgument(argument: string): string {
  const quoted = `"${argument.replace(/(\\*)"/g, '$1$1\\"').replace(/(\\*)$/, "$1$1")}"`;
  return quoted.replace(CMD_SPECIAL, "^$1").replace(CMD_SPECIAL, "^$1");
}

// A shell joins what it is given and reads the result as its own language: the arguments reach it already written
// in that language, as one line.
export function startOf(platform: NodeJS.Platform, command: string, args: string[]): Start {
  if (!needsShell(platform, command)) return { command, args, shell: false };
  return { command: [command, ...args.map(batchArgument)].join(" "), args: [], shell: true };
}

export function browserCommand(platform: NodeJS.Platform, url: string): { command: string; args: string[] } {
  if (platform === "darwin") return { command: "open", args: [url] };
  if (platform === "win32") {
    return { command: "cmd", args: ["/c", "start", "", url.replaceAll("&", "^&")] };
  }
  return { command: "xdg-open", args: [url] };
}

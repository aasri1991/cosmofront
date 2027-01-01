import { parseArgs } from "node:util";

import { APP_VARIABLE } from "../settings/settings.constants.ts";
import { DEFAULT_APP } from "../settings/settings.ts";
import type { Arguments } from "./cli.types.ts";

export function readArguments(given: string[]): Arguments {
  const separator = given.indexOf("--");
  const { values, positionals } = parseArgs({
    args: separator === -1 ? given : given.slice(0, separator),
    allowPositionals: true,
    options: {
      app: { type: "string" },
      type: { type: "string" },
      framework: { type: "string" },
      name: { type: "string" },
      help: { type: "boolean", short: "h" },
    },
  });
  const [command, ...args] = positionals;
  return {
    command,
    args,
    extra: separator === -1 ? [] : given.slice(separator + 1),
    app: values.app,
    type: values.type,
    framework: values.framework,
    name: values.name,
    help: values.help === true,
  };
}

// An address without its scheme still parses, as a scheme of its own: only a web address is one.
const isWebAddress = (given: string): boolean =>
  URL.canParse(given) && ["https:", "http:"].includes(new URL(given).protocol);

export function appAddress(option: string | undefined, env: NodeJS.ProcessEnv): string {
  const given = option ?? env[APP_VARIABLE] ?? DEFAULT_APP;
  if (!isWebAddress(given)) {
    throw new Error(`${given} is not an address: write it whole, as ${DEFAULT_APP} is.`);
  }
  return given.replace(/\/+$/, "");
}

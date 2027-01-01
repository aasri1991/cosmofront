import { readFileSync } from "node:fs";

import { readObject, readText } from "../json/json.ts";
import { runnerOf } from "../managers/managers.helpers.ts";
import { COMMAND } from "./settings.constants.ts";

const manifest = readObject(JSON.parse(readFileSync(new URL("../../package.json", import.meta.url), "utf8")));

function manifestText(field: string): string {
  const value = readText(manifest[field]);
  if (value === undefined) throw new Error(`This package's manifest has no ${field}.`);
  return value;
}

export const DEFAULT_APP = manifestText("homepage");

// The command as this person started it, for every line that tells them what to type next.
export const TYPED = `${runnerOf(process.env["npm_config_user_agent"])} ${COMMAND}`;

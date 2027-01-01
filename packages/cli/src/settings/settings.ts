import { readFileSync } from "node:fs";

import { readObject, readText } from "../json/json.ts";

const manifest = readObject(JSON.parse(readFileSync(new URL("../../package.json", import.meta.url), "utf8")));

function manifestText(field: string): string {
  const value = readText(manifest[field]);
  if (value === undefined) throw new Error(`This package's manifest has no ${field}.`);
  return value;
}

export const DEFAULT_APP = manifestText("homepage");

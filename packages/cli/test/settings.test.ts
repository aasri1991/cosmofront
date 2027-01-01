import { strict as assert } from "node:assert";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { readObject } from "../esm/json/json.js";
import { COMMAND } from "../esm/settings/settings.constants.js";
import { DEFAULT_APP } from "../esm/settings/settings.js";

const manifest = readObject(JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")));

test("the command every message prints is the name the package has on npm", () => {
  assert.equal(manifest["name"], COMMAND);
  assert.deepEqual(manifest["bin"], { [COMMAND]: "esm/cosmofront.js" });
});

test("the app the command talks to is the manifest's homepage", () => {
  assert.equal(DEFAULT_APP, manifest["homepage"]);
});

test("the usage names the runner the command was started with", () => {
  const usage = (userAgent: string | undefined): string => {
    const { npm_config_user_agent: _, ...env } = process.env;
    return execFileSync(process.execPath, [fileURLToPath(new URL("../esm/cosmofront.js", import.meta.url)), "--help"], {
      env: userAgent === undefined ? env : { ...env, npm_config_user_agent: userAgent },
      encoding: "utf8",
    });
  };
  assert.match(usage(undefined), /^Usage: npx cosmofront /);
  assert.match(usage("pnpm/12.23.0 npm/? node/v26.13.1 darwin arm64"), /^Usage: pnpm dlx cosmofront /);
  assert.match(usage("bun/1.4.5 npm/? node/v26.13.1 darwin arm64"), /^Usage: bunx cosmofront /);
});

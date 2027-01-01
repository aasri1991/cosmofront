import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { test } from "node:test";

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

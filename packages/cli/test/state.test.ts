import { strict as assert } from "node:assert";
import { readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { readKnownSignIn, stateFileName, stateFolder } from "../esm/state/state.helpers.js";
import { forgetState, readState, writeState } from "../esm/state/state.js";
import { testMachine } from "./support/test-machine.ts";

const APP = "http://127.0.0.1:4000";
const KNOWN = { gitUrl: `${APP}/git`, login: "ada", account: "account-1", setHelper: true };

test("the folder follows the system's own place for settings", () => {
  const home = "/home/ada";
  assert.equal(stateFolder({ env: {}, platform: "linux", home }), join(home, ".config", "cosmofront"));
  assert.equal(
    stateFolder({ env: { APPDATA: "/data" }, platform: "linux", home }),
    join(home, ".config", "cosmofront"),
  );
  assert.equal(stateFolder({ env: { APPDATA: "/data" }, platform: "win32", home }), join("/data", "cosmofront"));
  assert.equal(
    stateFolder({ env: { APPDATA: "/data", XDG_CONFIG_HOME: "/xdg" }, platform: "win32", home }),
    join("/xdg", "cosmofront"),
  );
});

test("each app has its own file", () => {
  assert.equal(stateFileName("https://cosmofront.com"), "cosmofront.com.json");
  assert.equal(stateFileName(APP), "127.0.0.1_4000.json");
});

test("a sign-in is read whole or not at all", () => {
  assert.deepEqual(readKnownSignIn({ ...KNOWN, setHelper: "yes" }), { ...KNOWN, setHelper: false });
  assert.equal(readKnownSignIn({ login: "ada" }), undefined);
  assert.equal(readKnownSignIn({ gitUrl: KNOWN.gitUrl, login: "ada", setHelper: true }), undefined);
  assert.equal(readKnownSignIn(null), undefined);
});

test("a sign-in is written for this user alone, read back, then forgotten", (context) => {
  const { machine } = testMachine(context);
  const file = join(stateFolder(machine), stateFileName(APP));
  assert.equal(readState(machine, APP), undefined);
  writeState(machine, APP, KNOWN);
  assert.deepEqual(JSON.parse(readFileSync(file, "utf8")), KNOWN);
  assert.equal(statSync(file).mode & 0o777, 0o600);
  assert.deepEqual(readState(machine, APP), KNOWN);
  assert.equal(readState(machine, "https://other.test"), undefined);
  writeFileSync(file, "{");
  assert.equal(readState(machine, APP), undefined);
  forgetState(machine, APP);
  forgetState(machine, APP);
  assert.throws(() => statSync(file), /ENOENT/);
});

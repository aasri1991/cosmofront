import { strict as assert } from "node:assert";
import { beforeEach, test } from "node:test";

import { settings } from "../../esm/server/settings/settings.js";

const NAMES = [
  "COSMOFRONT_STAGE",
  "SITE_URL",
  "COSMOFRONT_IMAGES_URL",
  "COSMOFRONT_FILES_URL",
  "COSMOFRONT_BLOG_URL",
  "COSMOFRONT_BLOG_KEY",
  "COSMOFRONT_MAIL_URL",
  "COSMOFRONT_MAIL_KEY",
  "ANALYTICS_SCRIPT_URL",
  "ANALYTICS_SITE_ID",
];

const ADDRESSES: [string, () => string | undefined][] = [
  ["SITE_URL", settings.siteUrl],
  ["COSMOFRONT_IMAGES_URL", settings.imagesUrl],
  ["COSMOFRONT_FILES_URL", settings.filesUrl],
];

const PAIRS: [string, string, () => unknown, (address: string, value: string) => unknown][] = [
  ["COSMOFRONT_BLOG_URL", "COSMOFRONT_BLOG_KEY", settings.blog, (url, key) => ({ url, key })],
  ["COSMOFRONT_MAIL_URL", "COSMOFRONT_MAIL_KEY", settings.mail, (url, key) => ({ url, key })],
  ["ANALYTICS_SCRIPT_URL", "ANALYTICS_SITE_ID", settings.analytics, (script, site) => ({ script, site })],
];

beforeEach(() => {
  for (const name of NAMES) {
    delete process.env[name];
  }
});

test("a setting that is unset or empty is undefined", () => {
  for (const value of [undefined, ""]) {
    if (value !== undefined) {
      for (const name of NAMES) {
        process.env[name] = value;
      }
    }
    for (const [name, accessor] of Object.entries(settings)) {
      assert.equal(accessor(), undefined, `${name} with ${JSON.stringify(value)}`);
    }
  }
});

test("the stage is the draft or the live one, and nothing else", () => {
  for (const stage of ["draft", "live"]) {
    process.env["COSMOFRONT_STAGE"] = stage;
    assert.equal(settings.stage(), stage);
  }
  for (const other of ["Draft", "production", " live"]) {
    process.env["COSMOFRONT_STAGE"] = other;
    assert.equal(settings.stage(), undefined, other);
  }
});

test("an address loses its trailing slashes and keeps its path", () => {
  for (const [name, accessor] of ADDRESSES) {
    process.env[name] = "https://host.example";
    assert.equal(accessor(), "https://host.example", name);
    process.env[name] = "https://host.example///";
    assert.equal(accessor(), "https://host.example", name);
    process.env[name] = "https://host.example/some/path/";
    assert.equal(accessor(), "https://host.example/some/path", name);
  }
});

test("an address that does not parse is undefined", () => {
  for (const [name, accessor] of ADDRESSES) {
    for (const value of ["host.example", "/images", "https://"]) {
      process.env[name] = value;
      assert.equal(accessor(), undefined, `${name} ${value}`);
    }
  }
});

test("the blog, the mail and the analytics need both of their values", () => {
  for (const [addressName, valueName, accessor, expected] of PAIRS) {
    process.env[addressName] = "https://door.example/";
    assert.equal(accessor(), undefined, `${addressName} alone`);
    process.env[valueName] = "value/";
    assert.deepEqual(accessor(), expected("https://door.example", "value/"));
    process.env[addressName] = "door.example";
    assert.equal(accessor(), undefined, `${addressName} that does not parse`);
    delete process.env[addressName];
    assert.equal(accessor(), undefined, `${valueName} alone`);
  }
});

test("a setting is read at each call", () => {
  process.env["SITE_URL"] = "https://first.example";
  assert.equal(settings.siteUrl(), "https://first.example");
  process.env["SITE_URL"] = "https://second.example";
  assert.equal(settings.siteUrl(), "https://second.example");
});

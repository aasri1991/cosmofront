import { strict as assert } from "node:assert";
import { beforeEach, test } from "node:test";

import { analyticsScript } from "../../esm/server/index.js";

beforeEach(() => {
  delete process.env["ANALYTICS_SCRIPT_URL"];
  delete process.env["ANALYTICS_SITE_ID"];
  delete process.env["SITE_URL"];
});

test("the analytics script is nothing until both its settings are there", () => {
  assert.equal(analyticsScript(), undefined);
  process.env["ANALYTICS_SCRIPT_URL"] = "https://analytics.example/script.js";
  assert.equal(analyticsScript(), undefined);
  delete process.env["ANALYTICS_SCRIPT_URL"];
  process.env["ANALYTICS_SITE_ID"] = "site-1";
  assert.equal(analyticsScript(), undefined);
});

test("the analytics script counts the site's own host alone", () => {
  process.env["ANALYTICS_SCRIPT_URL"] = "https://analytics.example/script.js";
  process.env["ANALYTICS_SITE_ID"] = "site-1";
  assert.deepEqual(analyticsScript(), {
    defer: true,
    src: "https://analytics.example/script.js",
    "data-website-id": "site-1",
  });
  process.env["SITE_URL"] = "https://www.shop.example:8443/fr/";
  assert.deepEqual(analyticsScript(), {
    defer: true,
    src: "https://analytics.example/script.js",
    "data-website-id": "site-1",
    "data-domains": "www.shop.example",
  });
});

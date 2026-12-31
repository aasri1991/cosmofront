import { strict as assert } from "node:assert";
import { beforeEach, test } from "node:test";

import { signVisitor } from "../../esm/server/index.js";
import { visitorNetworkOf } from "../../esm/server/visitor/visitor.helpers.js";

beforeEach(() => {
  process.env["COSMOFRONT_MAIL_URL"] = "https://mail.example";
  process.env["COSMOFRONT_MAIL_KEY"] = "mail-key";
});

test("an IPv4 address counts alone, an IPv6 one by its /64", () => {
  assert.equal(visitorNetworkOf("203.0.113.7"), "203.0.113.7");
  assert.equal(visitorNetworkOf("::ffff:203.0.113.7"), "::ffff:203.0.113.7");
  assert.equal(visitorNetworkOf("2001:db8:1:2:aaaa:bbbb:cccc:dddd"), "2001:db8:1:2::/64");
  assert.equal(visitorNetworkOf("2001:0DB8:0001:0002::1"), "2001:db8:1:2::/64");
  assert.equal(visitorNetworkOf("2001:db8::1"), "2001:db8:0:0::/64");
  assert.equal(visitorNetworkOf("::1"), "0:0:0:0::/64");
});

test("a visitor's token is a keyed hash: the same for one network, another under another key", async () => {
  const token = await signVisitor("2001:db8:1:2:aaaa:bbbb:cccc:dddd");
  assert.match(token ?? "", /^[0-9a-f]{64}$/);
  assert.equal(await signVisitor("2001:db8:1:2::9"), token);
  assert.notEqual(await signVisitor("2001:db8:1:3::9"), token);
  assert.notEqual(await signVisitor("203.0.113.7"), await signVisitor("203.0.113.8"));
  // HMAC-SHA256 of "203.0.113.7" under "mail-key", worked out apart from the package.
  const { createHmac } = await import("node:crypto");
  assert.equal(await signVisitor("203.0.113.7"), createHmac("sha256", "mail-key").update("203.0.113.7").digest("hex"));
  process.env["COSMOFRONT_MAIL_KEY"] = "other-key";
  assert.notEqual(await signVisitor("2001:db8:1:2::9"), token);
});

test("no token without an address or without the mail's key", async () => {
  for (const address of [null, undefined, ""]) {
    assert.equal(await signVisitor(address), undefined);
  }
  delete process.env["COSMOFRONT_MAIL_KEY"];
  assert.equal(await signVisitor("203.0.113.7"), undefined);
});

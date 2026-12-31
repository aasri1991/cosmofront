import { strict as assert } from "node:assert";
import { beforeEach, test } from "node:test";

import { askedPurposes, consentOf, holdGate, reopenConsent, storeConsent } from "../../esm/consent/store.js";

const KEY = "cosmofront-consent";
const DAY_MS = 24 * 60 * 60 * 1000;
const stored = new Map<string, string>();
let reloads = 0;

beforeEach(() => {
  stored.clear();
  reloads = 0;
  const window = Object.assign(new EventTarget(), {
    localStorage: {
      getItem: (name: string) => stored.get(name) ?? null,
      setItem: (name: string, value: string) => stored.set(name, value),
    },
    location: {
      reload: () => {
        reloads += 1;
      },
    },
  });
  Object.assign(globalThis, { window });
});

const chosen = (age: number, choices: Record<string, unknown>) =>
  stored.set(KEY, JSON.stringify({ at: new Date(Date.now() - age).toISOString(), choices }));

test("nothing is accepted before the visitor says so, nor by a value that is not a yes", () => {
  assert.equal(consentOf("media"), "unset");
  for (const value of ["not json", "null", '{"choices":{"media":true}}', '{"at":"soon","choices":{"media":true}}']) {
    stored.set(KEY, value);
    assert.equal(consentOf("media"), "unset", value);
  }
  chosen(DAY_MS, { media: "yes", marketing: false });
  assert.equal(consentOf("media"), "unset");
  assert.equal(consentOf("marketing"), "refused");
});

test("a choice lasts six months, then is asked again", () => {
  chosen(182 * DAY_MS, { media: true });
  assert.equal(consentOf("media"), "accepted");
  chosen(184 * DAY_MS, { media: true });
  assert.equal(consentOf("media"), "unset");
});

test("the banner asks for what the page holds and is not chosen on, and for past choices once reopened", () => {
  const release = holdGate("map", "media");
  assert.equal(askedPurposes(), "media");
  storeConsent({ media: true });
  assert.equal(consentOf("media"), "accepted");
  assert.equal(askedPurposes(), "");
  release();
  reopenConsent();
  assert.equal(askedPurposes(), "media");
  storeConsent({ media: false });
  assert.equal(consentOf("media"), "refused");
  assert.equal(reloads, 1, "what the page loaded leaves with it");
});

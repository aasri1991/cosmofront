import { strict as assert } from "node:assert";
import { beforeEach, test } from "node:test";

import {
  askedPurposes,
  consentOf,
  holdGate,
  holdRoot,
  leadsBanner,
  readPurposes,
  reopenConsent,
  storeConsent,
  storedChoices,
  subscribeToConsent,
} from "../../esm/consent/store.js";

const KEY = "cosmofront-consent";
const HOUR_MS = 60 * 60 * 1000;
const stored = new Map<string, string>();
let reloads = 0;
let full = false;

beforeEach(() => {
  stored.clear();
  reloads = 0;
  full = false;
  const window = Object.assign(new EventTarget(), {
    localStorage: {
      getItem: (name: string) => stored.get(name) ?? null,
      setItem: (name: string, value: string) => {
        if (full) {
          throw new Error("storage refused");
        }
        stored.set(name, value);
      },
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

test("the stored choices are the known purposes answered by a yes or a no", () => {
  assert.deepEqual(storedChoices(), {});
  chosen(HOUR_MS, {
    media: true,
    marketing: false,
    audience: "yes",
    weather: true,
  });
  assert.deepEqual(storedChoices(), { media: true, marketing: false });
});

test("a list of purposes is read in the platform's order, the unknown ones left out", () => {
  assert.deepEqual(readPurposes("media,audience"), ["audience", "media"]);
  assert.deepEqual(readPurposes("weather,marketing"), ["marketing"]);
  assert.deepEqual(readPurposes(""), []);
});

test("the first banner on the page leads, the next one once it is gone", () => {
  assert.equal(leadsBanner("first"), false);
  const releaseFirst = holdRoot("first");
  const releaseSecond = holdRoot("second");
  assert.equal(leadsBanner("first"), true);
  assert.equal(leadsBanner("second"), false);
  releaseFirst();
  assert.equal(leadsBanner("first"), false);
  assert.equal(leadsBanner("second"), true);
  releaseSecond();
  assert.equal(leadsBanner("second"), false);
});

test("releasing the same banner twice leaves the others in place", () => {
  const releaseFirst = holdRoot("first");
  const releaseSecond = holdRoot("second");
  releaseFirst();
  releaseFirst();
  assert.equal(leadsBanner("second"), true);
  releaseSecond();
  assert.equal(leadsBanner("second"), false);
});

test("a listener hears every change until it leaves", () => {
  let heard = 0;
  const leave = subscribeToConsent(() => {
    heard += 1;
  });
  storeConsent({ media: true });
  assert.equal(heard, 1);
  const releaseGate = holdGate("map", "media");
  releaseGate();
  assert.equal(heard, 3);
  const releaseRoot = holdRoot("root");
  releaseRoot();
  assert.equal(heard, 5);
  reopenConsent();
  assert.equal(heard, 6);
  leave();
  storeConsent({ media: true });
  assert.equal(heard, 6);
});

test("an answer on one purpose keeps the earlier ones on the others", () => {
  storeConsent({ audience: true, marketing: false });
  storeConsent({ media: true });
  assert.deepEqual(storedChoices(), {
    audience: true,
    marketing: false,
    media: true,
  });
  assert.equal(reloads, 0);
});

test("a refusal reloads the page only when it takes back an agreement", () => {
  storeConsent({ media: false });
  storeConsent({ media: false });
  assert.equal(reloads, 0);
  storeConsent({ media: true });
  storeConsent({ marketing: false });
  assert.equal(reloads, 0);
  storeConsent({ media: false });
  assert.equal(reloads, 1);
});

test("a browser that refuses storage has answered for this page: the banner closes and what was accepted loads", () => {
  const release = holdGate("video", "media");
  let heard = 0;
  subscribeToConsent(() => {
    heard += 1;
  });
  full = true;
  assert.equal(askedPurposes(), "media");
  storeConsent({ media: true });
  assert.equal(heard, 1);
  assert.equal(stored.size, 0);
  assert.equal(consentOf("media"), "accepted");
  assert.equal(askedPurposes(), "");
  storeConsent({ audience: false });
  assert.deepEqual(storedChoices(), { audience: false, media: true });
  // Storage answers again: the next answer is kept, with the ones the page remembered.
  full = false;
  storeConsent({ marketing: false });
  assert.deepEqual(JSON.parse(stored.get(KEY) ?? "null").choices, { audience: false, marketing: false, media: true });
  release();
});

test("a browser whose storage cannot be read has made no choice", () => {
  Object.defineProperty(globalThis.window, "localStorage", {
    get: () => {
      throw new Error("storage refused");
    },
  });
  assert.equal(consentOf("media"), "unset");
  assert.deepEqual(storedChoices(), {});
});

test("a choice dated in the future is no choice", () => {
  chosen(-HOUR_MS, { media: true });
  assert.equal(consentOf("media"), "unset");
});

test("several contents on the page are asked for once per purpose, in the platform's order", () => {
  const [releaseMap, releaseVideo, releaseCounter] = [
    holdGate("map", "media"),
    holdGate("video", "media"),
    holdGate("counter", "audience"),
  ];
  assert.equal(askedPurposes(), "audience,media");
  storeConsent({ audience: false });
  assert.equal(askedPurposes(), "media");
  releaseMap();
  assert.equal(askedPurposes(), "media");
  releaseVideo();
  assert.equal(askedPurposes(), "");
  releaseCounter();
});

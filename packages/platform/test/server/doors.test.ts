import { strict as assert } from "node:assert";
import { test } from "node:test";

import {
  sendAuthMail,
  sendMail,
  subscribe,
  uploadAddress,
  type AuthLinkMail,
  type AuthMailResult,
  type AuthNoticeMail,
  type NewsletterSignUp,
  type SubscribeResult,
} from "../../esm/server/index.js";
import { bodyOf, defined, fieldsOf } from "./server.helpers.ts";

interface SentCall {
  address: string;
  init: RequestInit;
  body: Record<string, unknown>;
}

const KEY = "0123abcd-0123abcd-0123-4567-89ab-0123456789ab";

test("an upload is fetched from the platform, anything else is the site's", () => {
  process.env["COSMOFRONT_IMAGES_URL"] = "https://images.example/";
  process.env["COSMOFRONT_FILES_URL"] = "https://files.example/";
  const picture = uploadAddress(new URL(`https://site.example/images/${KEY}?w=640&dpr=2&evil=1`));
  assert.equal(picture?.href, `https://images.example/${KEY}?w=640&dpr=2`);
  const document = uploadAddress(new URL(`https://site.example/files/${KEY}.pdf?download=1`));
  assert.equal(document?.href, `https://files.example/files/${KEY}.pdf`);
  const video = uploadAddress(new URL(`https://site.example/videos/${KEY}/720.mp4`));
  assert.equal(video?.href, `https://files.example/videos/${KEY}/720.mp4`);
  assert.equal(uploadAddress(new URL(`https://site.example/assets/${KEY}.pdf`)), undefined);
  assert.equal(uploadAddress(new URL(`https://site.example/videos/${KEY}.mp4`)), undefined);
  assert.equal(uploadAddress(new URL(`https://site.example/files/${KEY}/720.mp4`)), undefined);
  assert.equal(uploadAddress(new URL("https://site.example/images/logo.png")), undefined);
});

test("a stored file is known by its folder and key, whatever its kind", () => {
  process.env["COSMOFRONT_FILES_URL"] = "https://files.example";
  for (const path of [
    `/files/${KEY}.xlsx`,
    `/files/${KEY}.docx`,
    `/videos/${KEY}/720.webm`,
    `/videos/${KEY}/hd-av1.mp4`,
  ]) {
    assert.equal(uploadAddress(new URL(`https://site.example${path}`))?.href, `https://files.example${path}`, path);
  }
  const refused = [
    `/files/${KEY}`,
    `/files/${KEY}.`,
    `/files/${KEY}.pdf/more`,
    `/files/report.pdf`,
    `/files/${KEY}.tar.gz`,
    `/videos/${KEY}/720`,
    `/videos/${KEY}/sub/720.mp4`,
    `/videos/${KEY}/..%2Fother.mp4`,
    `/videos/clip/720.mp4`,
  ];
  for (const path of refused) {
    assert.equal(uploadAddress(new URL(`https://site.example${path}`)), undefined, path);
  }
});

test("a send names its visitor, and a capped visitor is refused like any other failure", async (context) => {
  process.env["COSMOFRONT_MAIL_URL"] = "https://mail.example";
  process.env["COSMOFRONT_MAIL_KEY"] = "mail-key";
  const sent: SentCall[] = [];
  const answers = [
    Response.json({ sent: true, stage: "live" }),
    Response.json({ error: "visitor", message: "used up" }, { status: 429 }),
  ];
  context.mock.method(globalThis, "fetch", async (address: string, init: RequestInit) => {
    sent.push({ address, init, body: bodyOf(init) });
    return answers.shift();
  });
  const visitor = "0f".repeat(32);
  const mail = {
    subject: "Hello",
    fields: [{ label: "Name", value: "Ada" }],
    visitor,
  };
  assert.deepEqual(await sendMail(mail), {
    ok: true,
    sent: true,
    unconfirmed: [],
  });
  assert.deepEqual(await sendMail(mail), { ok: false, reason: "visitor" });
  assert.equal(sent[0]?.address, "https://mail.example/v1");
  assert.equal(sent[0]?.body["visitor"], visitor);
  answers.push(Response.json({ sent: true, stage: "live" }));
  await sendMail({ subject: "Hello", html: "<p>Hi</p>", visitor: undefined });
  assert.equal("visitor" in defined(sent[2]).body, false);
});

test("an auth email is posted to the platform's auth door, without a visitor left undefined", async (context) => {
  process.env["COSMOFRONT_MAIL_URL"] = "https://mail.example/";
  process.env["COSMOFRONT_MAIL_KEY"] = "mail-key";
  const sent: SentCall[] = [];
  context.mock.method(globalThis, "fetch", async (address: string, init: RequestInit) => {
    sent.push({ address, init, body: bodyOf(init) });
    return Response.json({ sent: true, stage: "live" });
  });
  const visitor = "0f".repeat(32);
  const reset: AuthLinkMail = {
    kind: "reset",
    to: "ada@example.com",
    url: "https://site.example/reset?token=1",
    minutes: 60,
  };
  assert.deepEqual(await sendAuthMail({ ...reset, language: "fr", visitor }), {
    ok: true,
    sent: true,
  });
  assert.equal(sent[0]?.address, "https://mail.example/auth/v1");
  assert.equal(sent[0]?.init.method, "POST");
  assert.equal(fieldsOf(sent[0]?.init.headers)["authorization"], "Bearer mail-key");
  assert.deepEqual(sent[0]?.body, { ...reset, language: "fr", visitor });
  await sendAuthMail({
    kind: "code",
    to: "ada@example.com",
    code: "48213",
    visitor: undefined,
  });
  assert.deepEqual(sent[1]?.body, {
    kind: "code",
    to: "ada@example.com",
    code: "48213",
  });
});

test("every answer of the auth door is a result, and a log never holds what the site sent", async (context) => {
  process.env["COSMOFRONT_MAIL_URL"] = "https://mail.example";
  process.env["COSMOFRONT_MAIL_KEY"] = "mail-key";
  const cases: [number, unknown, AuthMailResult][] = [
    [200, { sent: true, stage: "live" }, { ok: true, sent: true }],
    [202, { sent: false, stage: "draft" }, { ok: true, sent: false }],
    [401, { error: "unauthorized" }, { ok: false, reason: "unauthorized" }],
    [400, { error: "invalid" }, { ok: false, reason: "invalid" }],
    [400, { error: "disposable" }, { ok: false, reason: "disposable" }],
    [400, { error: "unreachable" }, { ok: false, reason: "unreachable" }],
    [400, { error: "link" }, { ok: false, reason: "link" }],
    [429, { error: "visitor" }, { ok: false, reason: "visitor" }],
    [429, { error: "recipient", window: "minute" }, { ok: false, reason: "recipient", window: "minute" }],
    [429, { error: "recipient", window: "hour" }, { ok: false, reason: "recipient", window: "hour" }],
    [429, { error: "recipient", window: "day" }, { ok: false, reason: "recipient", window: "day" }],
    [429, { error: "limit", window: "minute" }, { ok: false, reason: "limit", window: "minute" }],
    [429, { error: "limit", window: "day" }, { ok: false, reason: "limit", window: "day" }],
    [429, { error: "budget" }, { ok: false, reason: "budget" }],
    [502, { error: "failed" }, { ok: false, reason: "failed" }],
    [500, { error: "something else" }, { ok: false, reason: "failed" }],
  ];
  const answers = cases.map(([httpStatus, body]) => Response.json(body, { status: httpStatus }));
  context.mock.method(globalThis, "fetch", async () => answers.shift());
  const logged: string[] = [];
  context.mock.method(console, "error", (...parts: unknown[]) => logged.push(JSON.stringify(parts)));
  const mail: AuthLinkMail = {
    kind: "magic-link",
    to: "ada@example.com",
    url: "https://site.example/in?token=secret-token",
  };
  for (const [httpStatus, body, result] of cases) {
    assert.deepEqual(await sendAuthMail(mail), result, `${httpStatus} ${JSON.stringify(body)}`);
  }
  assert.ok(logged.length > 0);
  for (const line of logged) {
    assert.ok(!line.includes("ada@example.com") && !line.includes("secret-token"), line);
  }
});

test("an auth email without the mail settings is unconfigured, and nothing is called", async (context) => {
  delete process.env["COSMOFRONT_MAIL_URL"];
  delete process.env["COSMOFRONT_MAIL_KEY"];
  const call = context.mock.method(globalThis, "fetch", async () => Response.json({ sent: true }));
  const notice: AuthNoticeMail = {
    kind: "password-changed",
    to: "ada@example.com",
  };
  assert.deepEqual(await sendAuthMail(notice), {
    ok: false,
    reason: "unconfigured",
  });
  assert.equal(call.mock.callCount(), 0);
});

test("a sign-up is posted to the platform's newsletter door, without what was left undefined", async (context) => {
  process.env["COSMOFRONT_MAIL_URL"] = "https://mail.example/";
  process.env["COSMOFRONT_MAIL_KEY"] = "mail-key";
  const sent: SentCall[] = [];
  context.mock.method(globalThis, "fetch", async (address: string, init: RequestInit) => {
    sent.push({ address, init, body: bodyOf(init) });
    return Response.json({ subscribed: true, stage: "live" });
  });
  const signUp: NewsletterSignUp = {
    email: "ada@example.com",
    language: "fr",
    label: "footer",
    page: "/blog/hello",
    visitor: "0f".repeat(32),
  };
  assert.deepEqual(await subscribe(signUp), { ok: true, stored: true });
  assert.equal(sent[0]?.address, "https://mail.example/newsletter/v1");
  assert.equal(sent[0]?.init.method, "POST");
  assert.equal(fieldsOf(sent[0]?.init.headers)["authorization"], "Bearer mail-key");
  assert.deepEqual(sent[0]?.body, signUp);
  await subscribe({
    email: "ada@example.com",
    label: undefined,
    page: undefined,
    visitor: undefined,
  });
  assert.deepEqual(sent[1]?.body, { email: "ada@example.com" });
});

test("every answer of the newsletter door is a result, and a log never holds the address", async (context) => {
  process.env["COSMOFRONT_MAIL_URL"] = "https://mail.example";
  process.env["COSMOFRONT_MAIL_KEY"] = "mail-key";
  const cases: [number, unknown, SubscribeResult][] = [
    [200, { subscribed: true, stage: "live" }, { ok: true, stored: true }],
    [202, { subscribed: false, stage: "draft" }, { ok: true, stored: false }],
    [400, { error: "invalid" }, { ok: false, reason: "invalid" }],
    [400, { error: "disposable" }, { ok: false, reason: "disposable" }],
    [400, { error: "unreachable" }, { ok: false, reason: "unreachable" }],
    [401, { error: "unauthorized" }, { ok: false, reason: "unauthorized" }],
    [409, { error: "off", service: "newsletter" }, { ok: false, reason: "failed" }],
    [429, { error: "visitor" }, { ok: false, reason: "visitor" }],
    [429, { error: "limit", window: "minute" }, { ok: false, reason: "limit", window: "minute" }],
    [429, { error: "limit" }, { ok: false, reason: "limit", window: "minute" }],
    [429, { error: "full" }, { ok: false, reason: "full" }],
    [500, { error: "something else" }, { ok: false, reason: "failed" }],
  ];
  const answers = cases.map(([httpStatus, body]) => Response.json(body, { status: httpStatus }));
  context.mock.method(globalThis, "fetch", async () => answers.shift());
  const logged: string[] = [];
  context.mock.method(console, "error", (...parts: unknown[]) => logged.push(JSON.stringify(parts)));
  for (const [httpStatus, body, result] of cases) {
    assert.deepEqual(await subscribe({ email: "ada@example.com" }), result, `${httpStatus} ${JSON.stringify(body)}`);
  }
  assert.ok(logged.length > 0);
  for (const line of logged) {
    assert.ok(!line.includes("ada@example.com"), line);
  }
});

test("a sign-up without the mail settings is unconfigured, and nothing is called", async (context) => {
  delete process.env["COSMOFRONT_MAIL_URL"];
  delete process.env["COSMOFRONT_MAIL_KEY"];
  const call = context.mock.method(globalThis, "fetch", async () => Response.json({ subscribed: true }));
  assert.deepEqual(await subscribe({ email: "ada@example.com" }), {
    ok: false,
    reason: "unconfigured",
  });
  assert.equal(call.mock.callCount(), 0);
});

// Accepted, with a body that is not what the door says: not JSON, empty, then JSON of the wrong shape.
const unreadable = (field: string) => [
  new Response("<h1>Hello</h1>"),
  new Response(null, { status: 204 }),
  Response.json({ stage: "live" }),
  Response.json({ [field]: "yes" }, { status: 202 }),
];

test("an accepted auth email whose answer cannot be read is a failure, logged in one line", async (context) => {
  process.env["COSMOFRONT_MAIL_URL"] = "https://mail.example";
  process.env["COSMOFRONT_MAIL_KEY"] = "mail-key";
  const logged = context.mock.method(console, "error", () => {});
  const answers = unreadable("sent");
  context.mock.method(globalThis, "fetch", async () => answers.shift());
  while (answers.length > 0) {
    assert.deepEqual(await sendAuthMail({ kind: "code", to: "ada@example.com", code: "48213" }), {
      ok: false,
      reason: "failed",
    });
  }
  assert.deepEqual(
    logged.mock.calls.map((call) => call.arguments),
    [200, 204, 200, 202].map((status) => [
      `The auth email's fate is unknown: the platform answered ${status} with nothing to read.`,
    ]),
  );
});

test("an accepted sign-up whose answer cannot be read is a failure, logged in one line", async (context) => {
  process.env["COSMOFRONT_MAIL_URL"] = "https://mail.example";
  process.env["COSMOFRONT_MAIL_KEY"] = "mail-key";
  const logged = context.mock.method(console, "error", () => {});
  const answers = unreadable("subscribed");
  context.mock.method(globalThis, "fetch", async () => answers.shift());
  while (answers.length > 0) {
    assert.deepEqual(await subscribe({ email: "ada@example.com" }), { ok: false, reason: "failed" });
  }
  assert.deepEqual(
    logged.mock.calls.map((call) => call.arguments),
    [200, 204, 200, 202].map((status) => [
      `The sign-up's fate is unknown: the platform answered ${status} with nothing to read.`,
    ]),
  );
});

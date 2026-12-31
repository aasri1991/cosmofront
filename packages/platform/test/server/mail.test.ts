import { strict as assert } from "node:assert";
import { beforeEach, test, type TestContext } from "node:test";

import { sendMail, type FieldsMail, type MailFailure, type MailResult } from "../../esm/server/index.js";
import { bodyOf, defined, fieldsOf } from "./server.helpers.ts";

const MAIL: FieldsMail = {
  subject: "A question",
  to: ["owner@site.example"],
  replyTo: "ada@visitor.example",
  fromName: "The shop",
  intro: "From the contact form",
  language: "fr",
  fields: [{ label: "Message", value: "my private words" }],
};

beforeEach(() => {
  process.env["COSMOFRONT_MAIL_URL"] = "https://mail.example/";
  process.env["COSMOFRONT_MAIL_KEY"] = "mail-key";
});

const answerWith = (context: TestContext, body: unknown, status = 200) =>
  context.mock.method(globalThis, "fetch", async () => Response.json(body, { status }));

test("an email is posted whole to the platform's mail door, with the site's key", async (context) => {
  const call = answerWith(context, { sent: true });
  await sendMail(MAIL);
  const [address, init] = defined(call.mock.calls[0]).arguments;
  assert.equal(address, "https://mail.example/v1");
  assert.equal(init?.method, "POST");
  assert.equal(fieldsOf(init?.headers)["authorization"], "Bearer mail-key");
  assert.deepEqual(bodyOf(defined(init)), MAIL);
});

test("an accepted email says whether it left, and which addresses are not confirmed", async (context) => {
  answerWith(context, { sent: false, stage: "draft" }, 202);
  assert.deepEqual(await sendMail(MAIL), {
    ok: true,
    sent: false,
    unconfirmed: [],
  });
  answerWith(context, {
    sent: true,
    unconfirmed: ["new@site.example"],
  });
  assert.deepEqual(await sendMail(MAIL), {
    ok: true,
    sent: true,
    unconfirmed: ["new@site.example"],
  });
});

test("an accepted email whose answer cannot be read is a failure, logged in one line", async (context) => {
  const logged = context.mock.method(console, "error", () => {});
  const answers = [
    new Response("<h1>Hello</h1>"),
    new Response(null, { status: 204 }),
    Response.json({ stage: "live" }),
    Response.json({ sent: "yes" }),
    Response.json({ sent: true, unconfirmed: "new@site.example" }),
    Response.json({ sent: true, unconfirmed: ["new@site.example", 4, null] }),
  ];
  const statuses = answers.map((answer) => answer.status);
  context.mock.method(globalThis, "fetch", async () => answers.shift());
  for (const _status of statuses) {
    assert.deepEqual(await sendMail(MAIL), { ok: false, reason: "failed" });
  }
  assert.deepEqual(
    logged.mock.calls.map((call) => call.arguments),
    statuses.map((status) => [`The email's fate is unknown: the platform answered ${status} with nothing to read.`]),
  );
});

test("a refusal the site can act on is its reason, without a log", async (context) => {
  const logged = context.mock.method(console, "error", () => {});
  const cases: [unknown, MailResult][] = [
    [
      { error: "unconfirmed", unconfirmed: ["new@site.example"] },
      { ok: false, reason: "unconfirmed", unconfirmed: ["new@site.example"] },
    ],
    [{ error: "unconfirmed" }, { ok: false, reason: "unconfirmed", unconfirmed: [] }],
    [
      { error: "limit", window: "minute" },
      { ok: false, reason: "limit", window: "minute" },
    ],
    [{ error: "limit" }, { ok: false, reason: "limit", window: "day" }],
    [{ error: "disposable" }, { ok: false, reason: "disposable" }],
    [{ error: "unreachable" }, { ok: false, reason: "unreachable" }],
  ];
  for (const [body, result] of cases) {
    answerWith(context, body, 400);
    assert.deepEqual(await sendMail(MAIL), result, JSON.stringify(body));
  }
  assert.equal(logged.mock.callCount(), 0);
});

test("a refusal of the call itself is logged, without the visitor's address or words", async (context) => {
  const logged = context.mock.method(console, "error", () => {});
  const cases: [number, unknown, MailFailure][] = [
    [400, { error: "invalid" }, "invalid"],
    [401, { error: "unauthorized" }, "unauthorized"],
    [500, { error: "brand-new" }, "failed"],
    [502, null, "failed"],
  ];
  for (const [status, body, reason] of cases) {
    answerWith(context, body, status);
    assert.deepEqual(await sendMail(MAIL), { ok: false, reason });
  }
  assert.deepEqual(
    logged.mock.calls.map((call) => call.arguments),
    cases.map(([status, body]) => [`The email was not sent: the platform answered ${status}`, body ?? {}]),
  );
  const lines = JSON.stringify(logged.mock.calls.map((call) => call.arguments));
  assert.equal(lines.includes("ada@visitor.example"), false);
  assert.equal(lines.includes("my private words"), false);
});

test("an email without the mail settings is unconfigured, and nothing is called", async (context) => {
  delete process.env["COSMOFRONT_MAIL_URL"];
  delete process.env["COSMOFRONT_MAIL_KEY"];
  const call = answerWith(context, { sent: true });
  assert.deepEqual(await sendMail(MAIL), { ok: false, reason: "unconfigured" });
  assert.equal(call.mock.callCount(), 0);
});

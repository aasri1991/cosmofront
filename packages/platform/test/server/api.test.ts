import { strict as assert } from "node:assert";
import { test, type TestContext } from "node:test";

import { recordOf } from "../../esm/server/api/api.helpers.js";
import { callPlatform } from "../../esm/server/api/call-platform.js";
import { readPlatform } from "../../esm/server/api/read-platform.js";
import { defined } from "./server.helpers.ts";

interface SentCall {
  address: string;
  init: RequestInit;
  headers: Headers;
}

const DOOR = { url: "https://door.example/mail", key: "door-key" };
const KEPT_ANSWERS = 200;

function configureBlog(context: TestContext) {
  process.env["COSMOFRONT_BLOG_URL"] = "https://core.example/blog/";
  process.env["COSMOFRONT_BLOG_KEY"] = "blog-key";
  context.after(() => {
    delete process.env["COSMOFRONT_BLOG_URL"];
    delete process.env["COSMOFRONT_BLOG_KEY"];
  });
}

// Answers the calls in order; the calls made are in the list returned.
function answerWith(context: TestContext, ...answers: (Response | Error)[]) {
  const calls: SentCall[] = [];
  context.mock.method(globalThis, "fetch", async (address: unknown, init: RequestInit) => {
    calls.push({
      address: String(address),
      init,
      headers: new Headers(init.headers),
    });
    const answer = answers.shift();
    if (answer instanceof Error) {
      throw answer;
    }
    return answer;
  });
  return calls;
}

const kept = (body: unknown, etag?: string) => Response.json(body, { headers: etag === undefined ? {} : { etag } });

test("the fields of an answer are read from an object alone", () => {
  assert.deepEqual(recordOf({ error: "limit", window: "day" }), {
    error: "limit",
    window: "day",
  });
  for (const body of [undefined, null, "error", 429, true]) {
    assert.deepEqual(recordOf(body), {}, String(body));
  }
});

test("a write without a door is unconfigured, and nothing is called", async (context) => {
  const calls = answerWith(context);
  assert.deepEqual(await callPlatform(undefined, "POST", "v1", { subject: "Hello" }), {
    ok: false,
    reason: "unconfigured",
  });
  assert.equal(calls.length, 0);
});

test("a write sends its method, its key and its JSON body, and hands back the answer", async (context) => {
  const response = Response.json({ sent: true }, { status: 202 });
  const calls = answerWith(context, response);
  const call = await callPlatform(DOOR, "PATCH", "v1/comments/c1", {
    text: "Hi",
  });
  assert.ok(call.ok === true);
  assert.equal(call.response, response);
  assert.deepEqual(call.body, { sent: true });
  const { address, init, headers } = defined(calls[0]);
  assert.equal(address, "https://door.example/mail/v1/comments/c1");
  assert.equal(init.method, "PATCH");
  assert.equal(init.body, '{"text":"Hi"}');
  assert.equal(init.cache, "no-store");
  assert.ok(init.signal instanceof AbortSignal);
  assert.equal(headers.get("authorization"), "Bearer door-key");
  assert.equal(headers.get("content-type"), "application/json");
});

test("a write without a body names no content type", async (context) => {
  const calls = answerWith(context, Response.json({}));
  await callPlatform(DOOR, "DELETE", "v1/comments?author=u1");
  assert.equal("body" in defined(calls[0]).init, false);
  assert.equal(calls[0]?.headers.has("content-type"), false);
  assert.equal(calls[0]?.headers.get("authorization"), "Bearer door-key");
});

test("a write the platform does not answer in time is a timeout, any other failure is the network's", async (context) => {
  answerWith(
    context,
    new DOMException("The operation timed out", "TimeoutError"),
    new DOMException("The operation was aborted", "AbortError"),
    new TypeError("fetch failed"),
  );
  assert.deepEqual(await callPlatform(DOOR, "POST", "v1", {}), {
    ok: false,
    reason: "timeout",
  });
  assert.deepEqual(await callPlatform(DOOR, "POST", "v1", {}), {
    ok: false,
    reason: "network",
  });
  assert.deepEqual(await callPlatform(DOOR, "POST", "v1", {}), {
    ok: false,
    reason: "network",
  });
});

test("an answer that is empty or not JSON has no body", async (context) => {
  answerWith(
    context,
    new Response(null, { status: 204 }),
    new Response("<h1>Bad gateway</h1>", { status: 502 }),
    new Response("", { status: 200 }),
  );
  for (const status of [204, 502, 200]) {
    const call = await callPlatform(DOOR, "POST", "v1", {});
    assert.ok(call.ok === true);
    assert.equal(call.response.status, status);
    assert.equal(call.body, undefined);
  }
});

test("a read without the blog's settings rejects, and nothing is called", async (context) => {
  const calls = answerWith(context);
  await assert.rejects(readPlatform("/unconfigured"), {
    message: "The blog is not configured: COSMOFRONT_BLOG_URL and COSMOFRONT_BLOG_KEY are unset.",
  });
  assert.equal(calls.length, 0);
});

test("a read without a query has no question mark in its address", async (context) => {
  configureBlog(context);
  const calls = answerWith(context, kept({}), kept({}));
  await readPlatform("/plain");
  await readPlatform("/plain", { locale: undefined });
  assert.deepEqual(
    calls.map((call) => call.address),
    ["https://core.example/blog/v1/plain", "https://core.example/blog/v1/plain"],
  );
});

test("a read sends its key and its query: lists joined by commas, numbers and booleans as text", async (context) => {
  configureBlog(context);
  const calls = answerWith(context, kept({ found: true }));
  const answer = await readPlatform("/query", {
    locale: "fr",
    include: ["authors", "categories"],
    page: 2,
    featured: false,
    author: undefined,
    category: "a & b",
  });
  assert.deepEqual(answer, { found: true });
  const address = new URL(defined(calls[0]).address);
  assert.equal(address.origin + address.pathname, "https://core.example/blog/v1/query");
  assert.deepEqual(
    [...address.searchParams],
    [
      ["locale", "fr"],
      ["include", "authors,categories"],
      ["page", "2"],
      ["featured", "false"],
      ["category", "a & b"],
    ],
  );
  assert.equal(calls[0]?.headers.get("authorization"), "Bearer blog-key");
  assert.equal(calls[0]?.init.cache, "no-store");
});

test("a read is conditional only when its last answer carried an etag", async (context) => {
  configureBlog(context);
  const calls = answerWith(
    context,
    kept({ version: 1 }),
    kept({ version: 2 }, '"2"'),
    new Response(null, { status: 304 }),
  );
  assert.deepEqual(await readPlatform("/conditional"), { version: 1 });
  assert.deepEqual(await readPlatform("/conditional"), { version: 2 });
  assert.deepEqual(await readPlatform("/conditional"), { version: 2 });
  assert.deepEqual(
    calls.map((call) => call.headers.get("if-none-match")),
    [null, null, '"2"'],
  );
});

test("an entry that is gone answers undefined, and its last answer is forgotten", async (context) => {
  configureBlog(context);
  const calls = answerWith(
    context,
    kept({ found: true }, '"1"'),
    new Response("{}", { status: 404 }),
    new Response("down", { status: 503 }),
  );
  assert.deepEqual(await readPlatform("/gone"), { found: true });
  assert.equal(await readPlatform("/gone"), undefined);
  await assert.rejects(readPlatform("/gone"), {
    message: "The platform answered 503",
  });
  assert.equal(calls[2]?.headers.has("if-none-match"), false);
});

test("a refused read throws its status and text, whatever answer was kept", async (context) => {
  configureBlog(context);
  answerWith(context, kept({ found: true }, '"1"'), new Response("bad key", { status: 401 }));
  await readPlatform("/refused");
  await assert.rejects(readPlatform("/refused"), {
    message: "The platform answered 401: bad key",
  });
});

test("a failing platform throws when no answer was kept", async (context) => {
  configureBlog(context);
  const failure = new TypeError("fetch failed");
  answerWith(context, new Response("slow down", { status: 429 }), new Response("down", { status: 500 }), failure);
  await assert.rejects(readPlatform("/never-kept"), {
    message: "The platform answered 429",
  });
  await assert.rejects(readPlatform("/never-kept"), {
    message: "The platform answered 500",
  });
  await assert.rejects(readPlatform("/never-kept"), {
    message: "The platform did not answer",
    cause: failure,
  });
});

test("the last answer is served while the platform limits its calls or cannot be reached", async (context) => {
  configureBlog(context);
  const logged = context.mock.method(console, "error", () => {});
  answerWith(context, kept({ found: true }), new Response("slow down", { status: 429 }), new TypeError("fetch failed"));
  await readPlatform("/limited");
  assert.deepEqual(await readPlatform("/limited"), { found: true });
  assert.deepEqual(await readPlatform("/limited"), { found: true });
  assert.deepEqual(
    logged.mock.calls.map((call) => call.arguments),
    [
      ["The platform answered 429 for /limited: its last answer is served."],
      ["The platform did not answer for /limited: its last answer is served."],
    ],
  );
});

// Answers of status 200: one cut off on its way, one that is a page and not JSON.
const cutOff = () =>
  new Response(
    new ReadableStream({
      start(controller) {
        controller.enqueue(new TextEncoder().encode('{"found":'));
      },
      pull(controller) {
        controller.error(new TypeError("terminated"));
      },
    }),
    { headers: { etag: '"cut"' } },
  );
const notJson = () => new Response("<h1>Hello</h1>", { headers: { etag: '"page"' } });

test("the last answer is served when a new one cannot be read, and stays the one kept", async (context) => {
  configureBlog(context);
  const logged = context.mock.method(console, "error", () => {});
  const calls = answerWith(
    context,
    kept({ found: true }, '"1"'),
    cutOff(),
    notJson(),
    new Response(null, { status: 304 }),
  );
  for (let time = 0; time < 4; time += 1) {
    assert.deepEqual(await readPlatform("/unreadable"), { found: true });
  }
  assert.deepEqual(
    calls.map((call) => call.headers.get("if-none-match")),
    [null, '"1"', '"1"', '"1"'],
  );
  const line = "The platform's answer could not be read for /unreadable: its last answer is served.";
  assert.deepEqual(
    logged.mock.calls.map((call) => call.arguments),
    [[line], [line]],
  );
});

test("an answer that cannot be read rejects when none was kept, and is not kept itself", async (context) => {
  configureBlog(context);
  const calls = answerWith(context, cutOff(), notJson(), kept({ found: true }));
  for (let time = 0; time < 2; time += 1) {
    await assert.rejects(readPlatform("/never-read"), { message: "The platform's answer could not be read" });
  }
  assert.deepEqual(await readPlatform("/never-read"), { found: true });
  assert.equal(calls[2]?.headers.has("if-none-match"), false);
});

test("past 200 kept answers the one written longest ago is dropped", async (context) => {
  configureBlog(context);
  const conditions = new Map<string | null, string | null>();
  context.mock.method(globalThis, "fetch", async (address: string | URL, init: RequestInit) => {
    const number = new URL(address).searchParams.get("number");
    conditions.set(number, new Headers(init.headers).get("if-none-match"));
    return kept({ number }, `"${number}"`);
  });
  const ask = (number: number) => readPlatform("/crowd", { number });
  for (let number = 0; number < KEPT_ANSWERS; number += 1) {
    await ask(number);
  }
  await ask(0);
  assert.equal(conditions.get("0"), '"0"');
  await ask(KEPT_ANSWERS);
  await ask(2);
  assert.equal(conditions.get("2"), '"2"');
  await ask(0);
  assert.equal(conditions.get("0"), '"0"');
  await ask(1);
  assert.equal(conditions.get("1"), null);
});

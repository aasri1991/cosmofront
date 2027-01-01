import { strict as assert } from "node:assert";
import { test } from "node:test";

import { ask } from "../esm/api/api.js";
import { testApp } from "./support/test-app.ts";

test("the app is asked under its own path, and its status and answer are returned", async (context) => {
  const app = await testApp(context, {
    "/a": [{ status: 201, body: { b: 1 } }],
    "/page": [{ status: 502, text: "<html>" }],
    "/list": [{ status: 200, body: ["a"] }],
  });
  assert.deepEqual(await ask(app.address, "/a", { c: 2 }), { status: 201, answer: { b: 1 } });
  assert.deepEqual(app.calls, [{ path: "/a", body: { c: 2 } }]);
  assert.deepEqual(await ask(app.address, "/page", {}), { status: 502, answer: {} });
  assert.deepEqual(await ask(app.address, "/list", {}), { status: 200, answer: {} });
});

test("an app that cannot be reached is said by its address", async () => {
  // Port 9 is refused by fetch itself: nothing is sent.
  await assert.rejects(ask("http://127.0.0.1:9", "/a", {}), {
    message: "http://127.0.0.1:9 could not be reached. Check your connection, then run the command again.",
  });
});

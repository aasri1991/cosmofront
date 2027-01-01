import { strict as assert } from "node:assert";
import { test } from "node:test";

import { readList, readObject, readText, readTexts } from "../esm/json/json.js";

test("a value of another kind than the one read is taken as missing", () => {
  assert.deepEqual(readObject({ a: 1 }), { a: 1 });
  for (const value of [null, undefined, "a", 1, ["a"]]) assert.deepEqual(readObject(value), {});
  assert.equal(readText("a"), "a");
  assert.equal(readText(1), undefined);
  assert.deepEqual(readList(["a", 1]), ["a", 1]);
  assert.deepEqual(readList({ length: 1 }), []);
  assert.deepEqual(readTexts(["a", 1, null, "b"]), ["a", "b"]);
});

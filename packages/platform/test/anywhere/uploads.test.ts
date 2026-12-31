import { strict as assert } from "node:assert";
import { test } from "node:test";

import { isUnsplash, isUpload, picturePath } from "../../esm/index.js";

const KEY = "0123abcd-0123abcd-0123-4567-89ab-0123456789ab";

test("a stored file is known by its whole key and nothing around it", () => {
  assert.equal(isUpload(KEY), true);
  for (const value of [
    "",
    KEY.toUpperCase(),
    KEY.slice(9),
    ` ${KEY}`,
    `${KEY}\n`,
    `${KEY}.jpg`,
    `/images/${KEY}`,
    KEY.replace("a", "g"),
  ]) {
    assert.equal(isUpload(value), false, JSON.stringify(value));
  }
});

test("an Unsplash photo is known by its host over https", () => {
  assert.equal(isUnsplash("https://images.unsplash.com/photo-1?ixid=abc"), true);
  for (const value of [
    "http://images.unsplash.com/photo-1",
    "https://images.unsplash.com.elsewhere.example/photo-1",
    "https://unsplash.com/photos/1",
    "/images.unsplash.com/photo-1",
  ]) {
    assert.equal(isUnsplash(value), false, value);
  }
});

test("a stored picture is answered under the site's images", () => {
  assert.equal(picturePath(KEY), `/images/${KEY}`);
});

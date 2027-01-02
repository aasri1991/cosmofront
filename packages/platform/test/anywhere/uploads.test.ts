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

test("an Unsplash photo is known by a host under unsplash.com over https, however the address is written", () => {
  for (const value of [
    "https://images.unsplash.com/photo-1?ixid=abc",
    "https://Images.Unsplash.com/photo-1",
    "HTTPS://images.unsplash.com:443/photo-1",
    "https://plus.unsplash.com/premium_photo-1",
  ]) {
    assert.equal(isUnsplash(value), true, value);
  }
  for (const value of [
    "http://images.unsplash.com/photo-1",
    "https://images.unsplash.com.elsewhere.example/photo-1",
    "https://elsewhere.example/images.unsplash.com/photo-1",
    "https://images.unsplash.com@elsewhere.example/photo-1",
    "https://notunsplash.com/photo-1",
    "https://images.notunsplash.com/photo-1",
    "https://unsplash.com/photos/1",
    "https://images.unsplash.com",
    "/images.unsplash.com/photo-1",
  ]) {
    assert.equal(isUnsplash(value), false, value);
  }
});

test("a stored picture is answered under the site's images", () => {
  assert.equal(picturePath(KEY), `/images/${KEY}`);
});

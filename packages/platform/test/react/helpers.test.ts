import { strict as assert } from "node:assert";
import { test } from "node:test";

import { inGrid, posterOf, ratioOf, share } from "../../esm/react/blog/blog.helpers.js";
import { attributesOf } from "../../esm/react/blog/blog-html/blog-html.helpers.js";
import { htmlOf } from "../../esm/react/comments/comments.helpers.js";
import { afterOwn, joinClasses } from "../../esm/react/react.helpers.js";
import { clickWith } from "./click.helpers.ts";

const KEY = "0123abcd-0123abcd-0123-4567-89ab-0123456789ab";
const below = (width: string) => `below ${width}`;
const above = (width: string) => `above ${width}`;

test("classes are joined, the missing ones skipped, and none gives no attribute", () => {
  assert.equal(joinClasses("one", undefined, "", "two three"), "one two three");
  assert.equal(joinClasses(undefined, ""), undefined);
  assert.equal(joinClasses(), undefined);
});

test("the site's handler runs first, then the part's with the same event", () => {
  const calls: [string, unknown][] = [];
  const event = clickWith(
    afterOwn(
      (heard) => calls.push(["own", heard]),
      (heard) => calls.push(["part", heard]),
    ),
  );
  assert.deepEqual(
    calls.map(([name]) => name),
    ["own", "part"],
  );
  assert.ok(calls.every(([, heard]) => heard === event));
});

test("the part's handler is skipped once the site's prevents the default, and runs alone without one", () => {
  const calls: string[] = [];
  clickWith(
    afterOwn(
      (event) => {
        calls.push("own");
        event.preventDefault();
      },
      () => calls.push("part"),
    ),
  );
  assert.deepEqual(calls, ["own"]);
  clickWith(afterOwn(undefined, () => calls.push("alone")));
  assert.deepEqual(calls, ["own", "alone"]);
});

test("a picture keeps its own shape once both its sides are known, 3:2 otherwise", () => {
  assert.equal(ratioOf({ src: "a", alt: "", width: 800, height: 600 }), "800:600");
  assert.equal(ratioOf({ src: "a", alt: "", width: 800 }), "3:2");
  assert.equal(ratioOf({ src: "a", alt: "", height: 600 }), "3:2");
});

test("a video's poster is asked at 1280 pixels where the picture can be resized", () => {
  assert.equal(posterOf(KEY), `/images/${KEY}?w=1280&fm=webp`);
  assert.equal(
    posterOf("https://images.unsplash.com/photo-1?ixid=abc&w=9"),
    "https://images.unsplash.com/photo-1?ixid=abc&w=1280&fm=webp&q=75",
  );
  assert.equal(posterOf("/photos/still.jpg"), "/photos/still.jpg");
});

test("a box in a grid has one width below 48rem and another from there up", () => {
  assert.deepEqual(inGrid([{ width: "A" }], below, above), [
    { width: "below A" },
    { media: "(min-width: 48rem)", width: "above A" },
  ]);
});

test("a grid's own breakpoint takes the width in force there, the others keep theirs", () => {
  assert.deepEqual(
    inGrid(
      [{ media: "(min-width: 64rem)", width: "C" }, { width: "A" }, { media: "(min-width: 640px)", width: "B" }],
      below,
      above,
    ),
    [
      { width: "below A" },
      { media: "(min-width: 640px)", width: "below B" },
      { media: "(min-width: 48rem)", width: "above B" },
      { media: "(min-width: 64rem)", width: "above C" },
    ],
  );
});

test("a width already given at the grid's breakpoint is not given twice", () => {
  assert.deepEqual(inGrid([{ width: "A" }, { media: "(min-width: 768px)", width: "B" }], below, above), [
    { width: "below A" },
    { media: "(min-width: 768px)", width: "above B" },
  ]);
});

test("a column's share is the line less its gaps, divided by the columns", () => {
  assert.equal(share(3, 0.75)("42rem"), "calc((42rem - 1.5rem) / 3)");
  assert.equal(share(1, 2)("100vw"), "calc((100vw - 0rem) / 1)");
});

test("an element's id, class and start are read, their entities decoded once", () => {
  assert.deepEqual(attributesOf(""), {});
  assert.deepEqual(attributesOf(' id="a&amp;b" class="one two" start="3"'), {
    id: "a&b",
    className: "one two",
    start: "3",
  });
  assert.deepEqual(attributesOf(' ID="&quot;&#39;&lt;&gt;&amp;lt;"'), {
    id: "\"'<>&lt;",
  });
});

test("an attribute it does not know leaves the element unread", () => {
  assert.equal(attributesOf(' id="a" data-kind="x"'), undefined);
  assert.equal(attributesOf(' onclick="a()"'), undefined);
});

test("a comment that answers the thread itself is shown as it is", () => {
  assert.equal(htmlOf({ html: "<p>Yes</p>", replyTo: null }), "<p>Yes</p>");
});

test("a reply to a reply opens on the name it answers, inside its first paragraph if it has one", () => {
  const replyTo = { id: "one", name: "Ada & O'Neil" };
  const mention = '<span class="comment-mention">@Ada &#38; O&#39;Neil</span> ';
  assert.equal(htmlOf({ html: "<p>Yes</p><p>No</p>", replyTo }), `<p>${mention}Yes</p><p>No</p>`);
  assert.equal(htmlOf({ html: "<ul><li>Yes</li></ul>", replyTo }), `${mention}<ul><li>Yes</li></ul>`);
});

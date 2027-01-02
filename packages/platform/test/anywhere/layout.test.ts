import { strict as assert } from "node:assert";
import { execFileSync } from "node:child_process";
import { test } from "node:test";

import { readMedia, sizerOf, slotsOf } from "../../esm/pictures/layout.js";
import { LayoutError } from "../../esm/pictures/measure.js";
import type { SlotOrder } from "../../esm/index.js";

const KEY = "0123abcd-0123abcd-0123-4567-89ab-0123456789ab";
const LAYOUT_MODULE = new URL("../../esm/pictures/layout.js", import.meta.url).href;

const refuses = (layout: SlotOrder[], message: string) =>
  assert.throws(
    () => slotsOf(layout),
    (error) => {
      assert.ok(error instanceof LayoutError);
      assert.equal(error.message, message);
      return true;
    },
  );
const live = (code: string): unknown =>
  JSON.parse(
    execFileSync(
      process.execPath,
      ["--input-type=module", "-e", `import { sizerOf, slotsOf } from "${LAYOUT_MODULE}"; ${code}`],
      { encoding: "utf8", env: { ...process.env, NODE_ENV: "production" } },
    ),
  );

test("a breakpoint is read in pixels from px, rem or em", () => {
  assert.equal(readMedia("(min-width: 1024px)"), 1024);
  assert.equal(readMedia("(min-width: 64rem)"), 1024);
  assert.equal(readMedia("(min-width: 40.5em)"), 648);
  assert.equal(readMedia("  ( MIN-WIDTH :  48REM ) "), 768);
  assert.equal(readMedia("(min-width:640px)"), 640);
});

test("anything but a smallest width is no breakpoint", () => {
  for (const media of [
    "",
    "1024px",
    "min-width: 1024px",
    "(max-width: 1024px)",
    "(min-width: 1024)",
    "(min-width: 50vw)",
    "(min-width: 640px) and (max-width: 1024px)",
    "(width >= 640px)",
  ]) {
    assert.throws(
      () => readMedia(media),
      (error) => {
        assert.ok(error instanceof LayoutError);
        assert.equal(
          error.message,
          `"${media}" is not a breakpoint: write (min-width: 1024px) or (min-width: 64rem), the same as the layout's.`,
        );
        return true;
      },
    );
  }
});

test("a box of one size on every screen is one file", () => {
  assert.deepEqual(slotsOf([{ width: "300px", ratio: "3:2" }]), [{ width: 300, height: 200 }]);
});

test("the files come widest screen first, neighbours of the same size being one", () => {
  assert.deepEqual(
    slotsOf([
      { media: "(min-width: 64rem)", width: "36rem", ratio: "3:2" },
      { width: "min(100vw, 600px)", ratio: "1:1" },
    ]),
    [
      { media: "(min-width: 64em)", width: 576, height: 384 },
      { media: "(min-width: 30em)", width: 600, height: 600 },
      { media: "(min-width: 25em)", width: 479, height: 479 },
      { width: 399, height: 399 },
    ],
  );
});

test("a full-width box takes the widest screen of each range, up to 2560 pixels", () => {
  assert.deepEqual(
    slotsOf([{ width: "100vw", ratio: "1:1" }]).map((slot) => slot.width),
    [2560, 1920, 1535, 1279, 1023, 767, 639, 479, 399],
  );
});

test("a breakpoint of the layout's own cuts the ranges where it says", () => {
  assert.deepEqual(
    slotsOf([
      { width: "200px", ratio: "2:1" },
      { media: "(min-width: 700px)", width: "400px", ratio: "2:1" },
    ]),
    [
      { media: "(min-width: 43.75em)", width: 400, height: 200 },
      { width: 200, height: 100 },
    ],
  );
});

test("a width between two pixels goes up to the next one", () => {
  assert.deepEqual(slotsOf([{ width: "100.2px", ratio: "1:1" }]), [{ width: 101, height: 101 }]);
});

test("the smallest screens' entry is there once, no more, no less", () => {
  const message = "The layout needs exactly one entry without media: the box on the smallest screens.";
  refuses([], message);
  refuses([{ media: "(min-width: 40rem)", width: "10px", ratio: "1:1" }], message);
  refuses(
    [
      { width: "10px", ratio: "1:1" },
      { width: "20px", ratio: "1:1" },
    ],
    message,
  );
});

test("two entries at the same breakpoint are refused, whatever the unit", () => {
  refuses(
    [
      { width: "10px", ratio: "1:1" },
      { media: "(min-width: 64rem)", width: "20px", ratio: "1:1" },
      { media: "(min-width: 1024px)", width: "30px", ratio: "1:1" },
    ],
    "Two entries of the layout have the same breakpoint.",
  );
});

test("a box is never wider than five times its height, nor taller than five times its width", () => {
  assert.deepEqual(slotsOf([{ width: "1000px", ratio: "10:1" }]), [{ width: 1000, height: 200 }]);
  assert.deepEqual(slotsOf([{ width: "100px", ratio: "1:10" }]), [{ width: 100, height: 500 }]);
  assert.deepEqual(slotsOf([{ width: "160px", ratio: "1.6:0.9" }]), [{ width: 160, height: 90 }]);
});

test("a ratio that does not read is refused", () => {
  for (const ratio of ["16/9", "16", "", "0:1", "1:0", "-1:1", "a:b", "16 : 9"]) {
    refuses([{ width: "100px", ratio }], `"${ratio}" is not a ratio: write width:height, like 16:9, 4:3, 1:1 or 3:4.`);
  }
});

test("a box of no width is refused with the screen where it vanishes", () => {
  refuses([{ width: "0px", ratio: "1:1" }], '"0px" is no width at a 399px screen.');
  refuses([{ width: "-calc(10px)", ratio: "1:1" }], '"-calc(10px)" is no width at a 399px screen.');
  refuses([{ width: "calc(100vw - 30rem)", ratio: "1:1" }], '"calc(100vw - 30rem)" is no width at a 399px screen.');
});

test("a stored picture is asked at the site's own path", () => {
  const sizer = sizerOf(KEY, undefined, undefined);
  assert.ok(sizer !== undefined);
  assert.equal(sizer(300, 200, "avif"), `/images/${KEY}?w=300&h=200&fit=crop&fm=avif`);
  assert.equal(sizer(300, 200, "webp", 1), `/images/${KEY}?w=300&h=200&fit=crop&fm=webp`);
  assert.equal(sizer(300, 200, "jpg", 1.5), `/images/${KEY}?w=300&h=200&dpr=1.5&fit=crop&fm=jpg`);
});

test("an Unsplash photo keeps its own parameters and takes a quality per format", () => {
  const sizer = sizerOf("https://images.unsplash.com/photo-1?ixid=abc&w=9", undefined, undefined);
  assert.ok(sizer !== undefined);
  const base = "https://images.unsplash.com/photo-1?ixid=abc&w=300&h=200";
  assert.equal(sizer(300, 200, "avif"), `${base}&fit=crop&fm=avif&q=50`);
  assert.equal(sizer(300, 200, "webp"), `${base}&fit=crop&fm=webp&q=75`);
  assert.equal(sizer(300, 200, "jpg", 2), `${base}&dpr=2&fit=crop&fm=jpg&q=75`);
});

test("an Unsplash address written with capitals or its port is sized like any other", () => {
  const sizer = sizerOf("https://Images.Unsplash.com:443/photo-1", undefined, undefined);
  assert.equal(sizer?.(300, 200, "webp"), "https://images.unsplash.com/photo-1?w=300&h=200&fit=crop&fm=webp&q=75");
});

test("the focus stays inside the picture and the zoom between 1 and 3", () => {
  const cropOf = (focus: [number, number] | undefined, zoom: number | undefined) =>
    sizerOf(KEY, focus, zoom)?.(10, 10, "webp").split("&fm=webp")[1];
  assert.equal(cropOf([0.25, 0.75], undefined), "&crop=focalpoint&fp-x=0.25&fp-y=0.75");
  assert.equal(cropOf([-1, 4], 2), "&crop=focalpoint&fp-x=0&fp-y=1&fp-z=2");
  assert.equal(cropOf(undefined, 9), "&crop=focalpoint&fp-x=0.5&fp-y=0.5&fp-z=3");
  assert.equal(cropOf(undefined, 0.2), "&crop=focalpoint&fp-x=0.5&fp-y=0.5");
  assert.equal(cropOf([0.5, 0.5], 1), "&crop=focalpoint&fp-x=0.5&fp-y=0.5");
});

test("a path of the site has no sizes, any other address is refused while the page is written", () => {
  assert.equal(sizerOf("/photos/team.jpg", undefined, undefined), undefined);
  for (const src of ["//elsewhere.example/a.jpg", "https://elsewhere.example/a.jpg", "team.jpg", ""]) {
    assert.throws(() => sizerOf(src, undefined, undefined), {
      message: `Picture src "${src}" is neither a picture the image tool gave nor a path of the site's own.`,
    });
  }
});

test("on a live page a layout that does not read is logged and takes a standard box", () => {
  const answer = live(`
    const logged = [];
    console.error = (line) => logged.push(line);
    const slots = slotsOf([{ width: "50%", ratio: "1:1" }]);
    console.log(JSON.stringify({ slots, logged }));
  `);
  assert.deepEqual(answer, {
    slots: [{ width: 1280, height: 853 }],
    logged: [`A picture's layout does not read: "50%" uses %: a width shown is written in px, rem or vw.`],
  });
});

test("on a live page an address it does not know has no sizes, a stored picture keeps its own", () => {
  const answer = live(`
    console.log(JSON.stringify({
      unknown: sizerOf("https://elsewhere.example/a.jpg") === undefined,
      stored: sizerOf("${KEY}")(3, 2, "webp"),
    }));
  `);
  assert.deepEqual(answer, {
    unknown: true,
    stored: `/images/${KEY}?w=3&h=2&fit=crop&fm=webp`,
  });
});

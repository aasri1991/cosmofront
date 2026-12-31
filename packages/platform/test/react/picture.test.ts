import { strict as assert } from "node:assert";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { Picture, type PictureProps } from "../../esm/react/index.js";
import { uploadAddress } from "../../esm/server/index.js";

const KEY = "0123abcd-0123abcd-0123-4567-89ab-0123456789ab";
const PHOTO = "https://images.unsplash.com/photo-1?ixid=abc";
const LAYOUT = [
  { width: "calc(100vw - 2rem)", ratio: "4:3" },
  { media: "(min-width: 64rem)", width: "36rem", ratio: "3:2" },
];

const render = (props: Omit<PictureProps, "alt" | "layout">) =>
  renderToStaticMarkup(createElement(Picture, { alt: "", layout: LAYOUT, ...props })).replaceAll("&amp;", "&");
const sourcesOf = (html: string) =>
  [...html.matchAll(/<source ([^>]*)>/g)].map(([, attributes = ""]) => ({
    media: /media="([^"]*)"/.exec(attributes)?.[1],
    type: /type="([^"]*)"/.exec(attributes)?.[1],
    files: /srcSet="([^"]*)"/i.exec(attributes)?.[1]?.split(", ") ?? [],
  }));
const addressesOf = (html: string) => [
  ...sourcesOf(html).flatMap(({ files }) => files.map((file) => file.split(" ")[0] ?? "")),
  /<img [^>]*src="([^"]*)"/.exec(html)?.[1] ?? "",
];

test("every size a stored picture asks for reaches the resizer whole", () => {
  process.env["COSMOFRONT_IMAGES_URL"] = "https://images.example";
  const addresses = addressesOf(render({ src: KEY, focus: [0.2, 0.8], zoom: 2 }));
  assert.ok(addresses.length > 4);
  for (const address of addresses) {
    const asked = new URL(address, "https://site.example");
    assert.equal(asked.pathname, `/images/${KEY}`);
    const reached = uploadAddress(asked);
    assert.ok(reached !== undefined);
    assert.deepEqual([...reached.searchParams], [...asked.searchParams], address);
    assert.equal(asked.searchParams.get("fit"), "crop");
    assert.equal(asked.searchParams.get("crop"), "focalpoint");
    assert.equal(asked.searchParams.get("fp-x"), "0.2");
    assert.equal(asked.searchParams.get("fp-y"), "0.8");
    assert.equal(asked.searchParams.get("fp-z"), "2");
  }
});

test("each breakpoint asks for its box at its widest, in two formats, at 1x and 2x", () => {
  const sources = sourcesOf(render({ src: KEY }));
  const [widest] = sources;
  assert.ok(widest !== undefined);
  assert.equal(widest.media, "(min-width: 64em)");
  assert.deepEqual(widest.files, [
    `/images/${KEY}?w=576&h=384&fit=crop&fm=avif 1x`,
    `/images/${KEY}?w=576&h=384&dpr=2&fit=crop&fm=avif 2x`,
  ]);
  const smallest = sources.at(-1);
  assert.ok(smallest !== undefined);
  assert.equal(smallest.media, undefined);
  assert.equal(smallest.type, "image/webp");
  assert.equal(smallest.files[0], `/images/${KEY}?w=367&h=275&fit=crop&fm=webp 1x`);
});

test("an Unsplash photo keeps its address and its credit, a path of the site is shown as it is", () => {
  for (const address of addressesOf(render({ src: PHOTO }))) {
    const asked = new URL(address);
    assert.equal(`${asked.origin}${asked.pathname}`, "https://images.unsplash.com/photo-1");
    assert.equal(asked.searchParams.get("ixid"), "abc");
  }
  assert.match(render({ src: "/photos/team.jpg" }), /<picture><img src="\/photos\/team\.jpg"/);
  assert.throws(() => render({ src: "https://elsewhere.example/a.jpg" }), /neither a picture/);
});

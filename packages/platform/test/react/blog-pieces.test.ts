import { strict as assert } from "node:assert";
import { test } from "node:test";
import { createElement, type FunctionComponent } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import type { BlogBlock, BlogLinks } from "../../esm/index.js";
import { Blog, type BlogOptions } from "../../esm/react/index.js";
import { styled } from "./blog-style.helpers.ts";

type BlockOf<Type extends BlogBlock["type"]> = Extract<BlogBlock, { type: Type }>;
type GalleryPicture = BlockOf<"gallery">["pictures"][number];
type SiteProps = Omit<BlogOptions, "links"> & { className?: string };

const KEY = "0123abcd-0123abcd-0123-4567-89ab-0123456789ab";
const links: BlogLinks = (kind, slug) => (kind === "author" ? undefined : `/${kind}/${slug}`);
const render = <Block extends BlogBlock>(
  piece: FunctionComponent<BlogOptions & { block: Block; className?: string }>,
  block: NoInfer<Block>,
  props: SiteProps = {},
) => renderToStaticMarkup(createElement(piece, { block, links, ...props })).replaceAll("&amp;", "&");

const text = (words: string): BlockOf<"html"> => ({
  type: "html",
  tag: "p",
  html: `<p>${words}</p>`,
});
const picture = (more: Partial<GalleryPicture> = {}): GalleryPicture & { type: "picture" } => ({
  type: "picture",
  id: "one",
  src: KEY,
  alt: "A cat",
  caption: null,
  ...more,
});
const video = (more: Partial<BlockOf<"video">> = {}): BlockOf<"video"> => ({
  type: "video",
  id: "one",
  src: "/videos/a/720.mp4",
  sources: [],
  width: null,
  height: null,
  duration: null,
  poster: null,
  ...more,
});
const embed = (provider: string): BlockOf<"embed"> => ({
  type: "embed",
  provider,
  url: `https://${provider}.example/watch`,
  src: `https://${provider}.example/embed`,
});
const emptyColumns = (count: number): BlogBlock[][] => Array.from({ length: count }, () => []);
// The boxes the pictures ask in AVIF, widest screen first: [media, width, height].
const boxesOf = (html: string) =>
  [...html.matchAll(/<source ([^>]*)>/g)]
    .map(([, attributes = ""]) => attributes)
    .filter((attributes) => attributes.includes("image/avif"))
    .map((attributes) => [
      /media="([^"]*)"/.exec(attributes)?.[1],
      Number(/ width="(\d+)"/.exec(attributes)?.[1]),
      Number(/ height="(\d+)"/.exec(attributes)?.[1]),
    ]);

test("a block of any type is drawn by the piece of its type, the class handed on", () => {
  const blocks: BlogBlock[] = [
    text("Hi"),
    picture(),
    { type: "gallery", id: "g", pictures: [picture()] },
    video(),
    { type: "file", id: "f", src: "/files/a.pdf", name: "Menu" },
    embed("youtube"),
    { type: "button", label: "Go", href: "/go" },
    { type: "callout", tone: "tip", blocks: [text("Hi")] },
    { type: "columns", columns: [[text("Hi")], []] },
  ];
  for (const block of blocks) {
    assert.match(render(Blog.Block, block, { className: "mine" }), /class="[^"]*mine"/, block.type);
  }
  assert.deepEqual(Object.keys(Blog), ["Root", "Block", "Html"]);
  assert.equal(
    render(Blog.Html, text("Hi"), { className: "mine" }),
    render(Blog.Block, text("Hi"), { className: "mine" }),
  );
});

test("a block of a type it does not know draws nothing", () => {
  // @ts-expect-error a block the platform added after the package was written
  assert.equal(render(Blog.Block, { type: "poll" }), "");
});

test("an article's body carries its class before the site's", () => {
  assert.equal(
    renderToStaticMarkup(createElement(Blog.Root, { className: "mine", children: "Hi" })),
    '<div class="blog-body mine">Hi</div>',
  );
  assert.equal(renderToStaticMarkup(createElement(Blog.Root, null, "Hi")), '<div class="blog-body">Hi</div>');
});

test("a button leads to its address, or to the site's page of the entry it names", () => {
  assert.equal(
    render(Blog.Block, {
      type: "button",
      label: "Go",
      href: "https://elsewhere.example",
    }),
    '<p class="blog-button"><a href="https://elsewhere.example">Go</a></p>',
  );
  assert.equal(
    render(Blog.Block, { type: "button", label: "Read", href: "article:hello" }, { className: "mine" }),
    '<p class="blog-button mine"><a href="/article/hello">Read</a></p>',
  );
});

test("a button to a page the site does not have is not drawn", () => {
  assert.equal(render(Blog.Block, { type: "button", label: "Ada", href: "author:ada" }), "");
});

test("a callout says its tone and draws the blocks inside, their links included", () => {
  const block: BlockOf<"callout"> = {
    type: "callout",
    tone: "warning",
    blocks: [text('<a href="article:hello">Hi</a>'), { type: "button", label: "Go", href: "category:news" }],
  };
  assert.equal(
    render(Blog.Block, block, { className: "mine" }),
    '<aside class="blog-callout mine" data-tone="warning"><p><a href="/article/hello">Hi</a></p>' +
      '<p class="blog-button"><a href="/category/news">Go</a></p></aside>',
  );
});

test("the columns say how many they are, for the style sheet to set two to four side by side", () => {
  for (const count of [1, 2, 3, 4, 5]) {
    assert.equal(
      styled(render(Blog.Block, { type: "columns", columns: emptyColumns(count) })),
      `<div class="blog-columns" data-columns="${count}">${"<div></div>".repeat(count)}</div>`,
    );
  }
});

test("each column holds its own blocks", () => {
  assert.equal(
    styled(
      render(
        Blog.Block,
        {
          type: "columns",
          columns: [[text("One"), text("Two")], [text("Three")]],
        },
        { className: "mine" },
      ),
    ),
    '<div class="blog-columns mine" data-columns="2"><div><p>One</p><p>Two</p></div><div><p>Three</p></div></div>',
  );
});

test("a picture inside columns is asked at its column's width once they stand side by side", () => {
  const widestOf = (count: number) =>
    boxesOf(
      render(Blog.Block, {
        type: "columns",
        columns: [[picture()], ...emptyColumns(count - 1)],
      }),
    )[0];
  assert.deepEqual(widestOf(1), ["(min-width: 40em)", 672, 448]);
  assert.deepEqual(widestOf(2), ["(min-width: 48em)", 324, 216]);
  assert.deepEqual(widestOf(3), ["(min-width: 48em)", 208, 139]);
  assert.deepEqual(widestOf(4), ["(min-width: 48em)", 150, 100]);
  assert.deepEqual(widestOf(5), ["(min-width: 40em)", 672, 448]);
});

test("a picture inside columns keeps the whole line on a phone", () => {
  const boxes = boxesOf(render(Blog.Block, { type: "columns", columns: [[picture()], []] }));
  assert.deepEqual(boxes.at(-1), [undefined, 399, 266]);
});

test("a gallery's pictures are asked at half the line, then at a third, each with its caption", () => {
  const block: BlockOf<"gallery"> = {
    type: "gallery",
    id: "g",
    pictures: [picture({ id: "one", caption: "First" }), picture({ id: "two" })],
  };
  const drawn = styled(render(Blog.Block, block, { className: "mine" }));
  assert.match(drawn, /^<div class="blog-gallery mine"><figure class="blog-figure"><picture>/);
  assert.equal(drawn.match(/<figure class="blog-figure">/g)?.length, 2);
  assert.deepEqual(drawn.match(/<figcaption>.*?<\/figcaption>/g), ["<figcaption>First</figcaption>"]);
  const boxes = boxesOf(render(Blog.Block, { ...block, pictures: [picture()] }));
  assert.deepEqual(boxes[0], ["(min-width: 48em)", 216, 144]);
  assert.deepEqual(boxes.at(-1), [undefined, 194, 129]);
});

test("a picture has a caption only when it was given one", () => {
  assert.match(
    styled(render(Blog.Block, picture({ caption: "At rest" }), { className: "mine" })),
    /^<figure class="blog-figure mine"><picture>.*<\/picture><figcaption>At rest<\/figcaption><\/figure>$/,
  );
  assert.doesNotMatch(render(Blog.Block, picture()), /<img [^>]*class=/);
  assert.ok(!render(Blog.Block, picture()).includes("figcaption"));
  assert.ok(!render(Blog.Block, picture({ caption: "" })).includes("figcaption"));
});

test("a picture keeps its own shape, 3:2 when its sides are not known", () => {
  assert.deepEqual(boxesOf(render(Blog.Block, picture()))[0], ["(min-width: 40em)", 672, 448]);
  assert.deepEqual(boxesOf(render(Blog.Block, picture({ width: 1000, height: 1000 })))[0], [
    "(min-width: 40em)",
    672,
    672,
  ]);
});

test("a picture is sized from the text column the site gives", () => {
  const drawn = render(Blog.Block, picture({ focus: [0.2, 0.8], zoom: 2 }), {
    widths: [{ width: "300px" }],
  });
  assert.deepEqual(boxesOf(drawn), [[undefined, 300, 200]]);
  assert.match(drawn, /alt="A cat"/);
  assert.match(drawn, /&crop=focalpoint&fp-x=0\.2&fp-y=0\.8&fp-z=2/);
  assert.match(drawn, /style="object-position:20% 80%"/);
});

test("a video plays its encoded files, or its one file when it has none", () => {
  assert.equal(
    styled(render(Blog.Block, video())),
    '<video class="blog-video" controls="" preload="none"><source src="/videos/a/720.mp4"/></video>',
  );
  const sources = [
    { src: "/videos/a/1080.mp4", width: 1920, height: 1080 },
    { src: "/videos/a/720.mp4", width: 1280, height: 720 },
  ];
  assert.equal(
    styled(render(Blog.Block, video({ sources, width: 1920, height: 1080 }), { className: "mine" })),
    '<video class="blog-video mine" controls="" preload="none" width="1920" height="1080">' +
      '<source src="/videos/a/1080.mp4" type="video/mp4"/><source src="/videos/a/720.mp4" type="video/mp4"/></video>',
  );
});

test("a video's poster is resized where it can be", () => {
  const posterOf = (src: string) =>
    /poster="([^"]*)"/.exec(render(Blog.Block, video({ poster: { src, alt: "" } })))?.[1];
  assert.equal(posterOf(KEY), `/images/${KEY}?w=1280&fm=webp`);
  assert.equal(
    posterOf("https://images.unsplash.com/photo-1?ixid=abc"),
    "https://images.unsplash.com/photo-1?ixid=abc&w=1280&fm=webp&q=75",
  );
});

test("a file is a download link under its name", () => {
  assert.equal(
    render(Blog.Block, { type: "file", id: "f", src: "/files/a.pdf", name: "Menu <1>" }, { className: "mine" }),
    '<p class="blog-file mine"><a href="/files/a.pdf" download="">Menu &lt;1&gt;</a></p>',
  );
});

test("a third-party content is a link and a notice before the click, never its frame", () => {
  const drawn = styled(render(Blog.Block, embed("youtube"), { className: "mine" }));
  assert.match(
    drawn,
    /^<div data-embed="waiting" class="blog-embed mine" data-provider="youtube"><div class="blog-embed-offer"><a /,
  );
  assert.match(
    drawn,
    /<a href="https:\/\/youtube\.example\/embed" rel="noopener noreferrer">Show the content · youtube<\/a>/,
  );
  assert.match(drawn, /<p>This content comes from a third-party service, called only after your click\.<\/p>/);
  assert.ok(!drawn.includes("<iframe"));
});

test("a third-party content takes the site's words, and names its provider for the style sheet", () => {
  const drawn = styled(
    render(Blog.Block, embed("spotify"), {
      words: { play: "Écouter", notice: "Un service tiers." },
    }),
  );
  assert.match(drawn, /class="blog-embed" data-provider="spotify"/);
  assert.match(drawn, />Écouter · spotify<\/a><p>Un service tiers\.<\/p>/);
});

test("the style sheet is in the page once, however many pieces need it", () => {
  const blocks: BlogBlock[] = [
    { type: "columns", columns: [[picture()], [video(), embed("youtube")]] },
    { type: "gallery", id: "g", pictures: [picture(), picture({ id: "two" })] },
    { type: "html", tag: "p", html: '<p data-kind="x">Hi</p>' },
    video(),
  ];
  const body = renderToStaticMarkup(
    createElement(
      Blog.Root,
      null,
      blocks.map((block, index) => createElement(Blog.Block, { key: index, block, links })),
    ),
  );
  assert.match(styled(body), /^<div class="blog-body"><div class="blog-columns" /);
});

test("a piece that needs no rule brings no style sheet", () => {
  const blocks: BlogBlock[] = [
    text("Hi"),
    { type: "html", tag: "hr", html: "<hr />" },
    { type: "file", id: "f", src: "/files/a.pdf", name: "Menu" },
    { type: "button", label: "Go", href: "/go" },
    { type: "callout", tone: "tip", blocks: [text("Hi")] },
  ];
  for (const block of blocks) {
    const drawn = render(Blog.Block, block);
    assert.notEqual(drawn, "");
    assert.ok(!drawn.includes("<style"), block.type);
  }
});

import { strict as assert } from "node:assert";
import { beforeEach, test } from "node:test";
import { createElement, type Attributes, type FunctionComponent, type MouseEvent, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { Analytics, Comments, Consent, Embed } from "../../esm/react/index.js";
import { subscribeToConsent } from "../../esm/consent/store.js";
import { clickWith } from "./click.helpers.ts";

const SRC = "https://video.example/embed";
const labels = { audience: "Audience", marketing: "Marketing", media: "Media" };
const render = <Props extends object>(
  part: FunctionComponent<Props>,
  props?: (Attributes & NoInfer<Props>) | null,
  ...children: ReactNode[]
) => renderToStaticMarkup(createElement(part, props, ...children));
const inEmbed = (...children: ReactNode[]) => render(Embed.Root, { src: SRC, title: "Film", children });

// The click handler a part hands to the site's own element, read while it renders.
function handlerOf(draw: (own: ReactNode) => string): unknown {
  const handlers: unknown[] = [];
  const Own = ({ onClick }: { onClick?: unknown }) => {
    handlers.push(onClick);
    return null;
  };
  draw(createElement(Own));
  assert.equal(handlers.length, 1);
  return handlers[0];
}

beforeEach(() => {
  delete process.env["ANALYTICS_SCRIPT_URL"];
  delete process.env["ANALYTICS_SITE_ID"];
  delete process.env["SITE_URL"];
});

test("analytics loads nothing until both its settings are there", () => {
  assert.equal(render(Analytics), "");
  process.env["ANALYTICS_SCRIPT_URL"] = "https://analytics.example/script.js";
  assert.equal(render(Analytics), "");
  delete process.env["ANALYTICS_SCRIPT_URL"];
  process.env["ANALYTICS_SITE_ID"] = "site-1";
  assert.equal(render(Analytics), "");
});

test("analytics counts the site's own host alone", () => {
  process.env["ANALYTICS_SCRIPT_URL"] = "https://analytics.example/script.js";
  process.env["ANALYTICS_SITE_ID"] = "site-1";
  process.env["SITE_URL"] = "https://www.shop.example:8443/fr/";
  assert.equal(
    render(Analytics),
    '<script defer="" src="https://analytics.example/script.js" data-website-id="site-1" data-domains="www.shop.example"></script>',
  );
});

test("analytics names no host when the site's address is not known", () => {
  process.env["ANALYTICS_SCRIPT_URL"] = "https://analytics.example/script.js";
  process.env["ANALYTICS_SITE_ID"] = "site-1";
  assert.equal(
    render(Analytics),
    '<script defer="" src="https://analytics.example/script.js" data-website-id="site-1"></script>',
  );
});

test("a third-party content waits on its poster, its link and its notice, without its frame", () => {
  assert.equal(
    inEmbed(
      createElement(Embed.Poster, {
        key: "poster",
        children: createElement("b", null, "Still"),
      }),
      createElement(Embed.Play, { key: "play", className: "play" }, "Play"),
      createElement(Embed.Notice, { key: "notice" }, "From a third party"),
      createElement(Embed.Frame, { key: "frame" }),
    ),
    '<div data-embed="waiting"><b>Still</b>' +
      `<a href="${SRC}" rel="noopener noreferrer" class="play">Play</a><p>From a third party</p></div>`,
  );
});

test("each part of a third-party content can be the site's own element", () => {
  assert.equal(
    render(
      Embed.Root,
      { src: SRC, title: "Film", asChild: true, className: "part" },
      createElement(
        "section",
        { className: "own" },
        createElement(Embed.Play, { asChild: true }, createElement("a", { className: "link" }, "Play")),
        createElement(Embed.Notice, { asChild: true }, createElement("small", null, "Notice")),
      ),
    ),
    '<section class="part own" data-embed="waiting">' +
      `<a class="link" href="${SRC}" rel="noopener noreferrer">Play</a><small>Notice</small></section>`,
  );
});

test("a part of a third-party content outside its root says where it goes", () => {
  const parts = {
    Poster: () => render(Embed.Poster, null),
    Play: () => render(Embed.Play, null),
    Notice: () => render(Embed.Notice, null),
    Frame: () => render(Embed.Frame, null),
  };
  for (const [part, draw] of Object.entries(parts)) {
    assert.throws(draw, {
      message: `Embed.${part} goes inside Embed.Root.`,
    });
  }
});

test("the server never shows the banner nor the purposes, whatever the page holds", () => {
  assert.equal(
    render(
      Consent.Root,
      null,
      createElement(Consent.Banner, null, "Cookies?"),
      createElement(Consent.Choices, null, createElement(Consent.Purpose, { labels })),
      createElement(Consent.Gate, { purpose: "media", children: "Map" }),
    ),
    "",
  );
});

test("a gated content is its fallback on the server", () => {
  assert.equal(
    render(Consent.Gate, {
      purpose: "media",
      fallback: createElement("p", null, "No map"),
      children: "Map",
    }),
    "<p>No map</p>",
  );
});

test("the answers are plain buttons, saving only offered while customizing", () => {
  assert.equal(
    render(
      Consent.Root,
      null,
      createElement(Consent.Accept, { className: "yes" }, "Accept"),
      createElement(Consent.Refuse, { asChild: true }, createElement("a", { className: "no" }, "Refuse")),
      createElement(Consent.Customize, null, "Choose"),
      createElement(Consent.Save, null, "Save"),
    ),
    '<button type="button" class="yes">Accept</button><a class="no">Refuse</a>' +
      '<button type="button">Choose</button>',
  );
});

test("the button that asks again stands anywhere on the page", () => {
  assert.equal(render(Consent.Reopen, null, "Cookies"), '<button type="button">Cookies</button>');
  assert.equal(
    render(Consent.Reopen, { asChild: true, className: "part" }, createElement("a", { type: "text/html" }, "Cookies")),
    '<a type="text/html" class="part">Cookies</a>',
  );
});

test("a part of the consent outside its root says where it goes", () => {
  const parts = {
    Banner: () => render(Consent.Banner, null),
    Accept: () => render(Consent.Accept, null),
    Refuse: () => render(Consent.Refuse, null),
    Customize: () => render(Consent.Customize, null),
    Choices: () => render(Consent.Choices, null),
    Save: () => render(Consent.Save, null),
  };
  for (const [part, draw] of Object.entries(parts)) {
    assert.throws(draw, {
      message: `Consent.${part} goes inside Consent.Root.`,
    });
  }
});

test("a purpose's name and its checkbox go inside the choices", () => {
  const parts = {
    Purpose: createElement(Consent.Purpose, { labels }),
    Toggle: createElement(Consent.Toggle),
  };
  for (const [part, element] of Object.entries(parts)) {
    assert.throws(() => render(Consent.Root, null, element), {
      message: `Consent.${part} goes inside Consent.Choices.`,
    });
  }
});

test("a comment's text takes the site's attributes and its class after the package's", () => {
  assert.equal(
    render(Comments.Body, {
      comment: { html: "<p>Yes</p>", replyTo: null },
      className: "mine",
      id: "c1",
      lang: "fr",
    }),
    '<div id="c1" lang="fr" class="comment-body mine"><p>Yes</p></div>',
  );
});

test("the site's click handler on a consent button is kept, and can stop the answer", () => {
  const parts = {
    Accept: Consent.Accept,
    Refuse: Consent.Refuse,
    Customize: Consent.Customize,
    Reopen: Consent.Reopen,
  };
  for (const [name, part] of Object.entries(parts)) {
    const calls: string[] = [];
    const onClick = (event: MouseEvent) => {
      calls.push(name);
      event.preventDefault();
    };
    // No window here: an answer that ran all the same would throw.
    clickWith(
      handlerOf((own) => render(Consent.Root, null, createElement(part, { asChild: true, onClick, children: own }))),
    );
    assert.deepEqual(calls, [name]);
  }
});

test("asking again runs the site's handler, then opens the choice", (context) => {
  context.after(() => Reflect.deleteProperty(globalThis, "window"));
  Object.assign(globalThis, { window: new EventTarget() });
  const calls: string[] = [];
  subscribeToConsent(() => calls.push("asked"));
  const onClick = () => calls.push("site");
  clickWith(handlerOf((own) => render(Consent.Reopen, { asChild: true, onClick }, own)));
  assert.deepEqual(calls, ["site", "asked"]);
});

test("the site's click handler on a third-party content's link runs before the link is held back", () => {
  const preventedBefore: boolean[] = [];
  const onClick = (event: MouseEvent) => preventedBefore.push(event.defaultPrevented);
  const event = clickWith(
    handlerOf((own) => inEmbed(createElement(Embed.Play, { key: "play", asChild: true, onClick }, own))),
  );
  assert.deepEqual(preventedBefore, [false]);
  assert.equal(event.defaultPrevented, true);
});

import { strict as assert } from "node:assert";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { Slot } from "../../esm/react/slot/slot.js";
import { clickWith } from "./click.helpers.ts";

const clickOn = (element: ReturnType<typeof Slot>) => clickWith(element?.props.onClick);

test("anything but one element renders nothing", () => {
  const link = createElement("a", { key: "a" }, "Go");
  for (const children of [undefined, null, "Go", 3, [link], [link, link]]) {
    assert.equal(Slot({ children }), null);
  }
});

test("the part's attributes go onto the site's element, whose own win", () => {
  const child = createElement("a", { href: "/own", className: "own" }, "Go");
  const part = { href: "/part", title: "Part", className: "part" };
  assert.equal(
    renderToStaticMarkup(createElement(Slot, part, child)),
    '<a href="/own" class="part own" title="Part">Go</a>',
  );
});

test("an element without any class gets no class attribute", () => {
  assert.equal(renderToStaticMarkup(createElement(Slot, {}, createElement("b", null, "Go"))), "<b>Go</b>");
});

test("a click runs the site's handler, then the part's", () => {
  const calls: string[] = [];
  const merged = Slot({
    onClick: () => calls.push("part"),
    children: createElement("button", { onClick: () => calls.push("own") }),
  });
  clickOn(merged);
  assert.deepEqual(calls, ["own", "part"]);
});

test("a click the site's handler prevents never reaches the part", () => {
  const calls: string[] = [];
  const merged = Slot({
    onClick: () => calls.push("part"),
    children: createElement("button", {
      onClick: (event) => {
        calls.push("own");
        event.preventDefault();
      },
    }),
  });
  clickOn(merged);
  assert.deepEqual(calls, ["own"]);
});

test("a click with no handler on either side does nothing", () => {
  assert.equal(clickOn(Slot({ children: createElement("button") })).defaultPrevented, false);
});

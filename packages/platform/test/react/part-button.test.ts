import { strict as assert } from "node:assert";
import { test } from "node:test";
import { createElement, type ComponentProps, type MouseEvent } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { PartButton } from "../../esm/react/part-button/part-button.js";
import { Slot } from "../../esm/react/slot/slot.js";
import { clickWith } from "./click.helpers.ts";

const render = (props: ComponentProps<typeof PartButton>) => renderToStaticMarkup(createElement(PartButton, props));
const nothing = () => {};

test("a part that is a button is a plain button, never one that submits a form", () => {
  assert.equal(
    render({ onPress: nothing, className: "yes", children: "Accept" }),
    '<button type="button" class="yes">Accept</button>',
  );
});

test("the site's own element keeps its own kind: a link gets no type, a button keeps its own", () => {
  assert.equal(
    render({ onPress: nothing, asChild: true, className: "part", children: createElement("a", { href: "/no" }, "No") }),
    '<a href="/no" class="part">No</a>',
  );
  assert.equal(
    render({ onPress: nothing, asChild: true, children: createElement("button", { type: "submit" }, "No") }),
    '<button type="submit">No</button>',
  );
});

test("a press runs the site's handler, then the part's, unless the site's prevents it", () => {
  for (const prevents of [false, true]) {
    const calls: string[] = [];
    const site = (name: string) => (event: MouseEvent) => {
      calls.push(name);
      if (prevents) {
        event.preventDefault();
      }
    };
    const onPress = () => calls.push("part");
    const own = prevents ? ["site"] : ["site", "part"];

    clickWith(PartButton({ onPress, onClick: site("site") }).props.onClick);
    assert.deepEqual(calls.splice(0), own);

    const merged = PartButton({ asChild: true, onPress, onClick: site("site"), children: createElement("a") });
    assert.equal(merged.type, Slot);
    clickWith(Slot(merged.props)?.props.onClick);
    assert.deepEqual(calls.splice(0), own);

    const child = createElement("a", { onClick: site("child") });
    clickWith(Slot(PartButton({ asChild: true, onPress, children: child }).props)?.props.onClick);
    assert.deepEqual(calls, prevents ? ["child"] : ["child", "part"]);
  }
});

test("a press without a handler of the site's runs the part's alone", () => {
  let pressed = 0;
  clickWith(
    PartButton({
      onPress: () => {
        pressed += 1;
      },
    }).props.onClick,
  );
  assert.equal(pressed, 1);
});

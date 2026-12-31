import { strict as assert } from "node:assert";

// The handler is read as unknown: the event is only the part of a click the package uses, not a whole React event.
export function clickWith(handler: unknown) {
  const event = {
    defaultPrevented: false,
    preventDefault() {
      this.defaultPrevented = true;
    },
  };
  assert.ok(typeof handler === "function", "no click handler");
  handler(event);
  return event;
}

import { strict as assert } from "node:assert";

export function defined<Value>(value: Value): NonNullable<Value> {
  assert.ok(value !== undefined && value !== null, "a value is missing");
  return value;
}

export function fieldsOf(value: unknown): Record<string, unknown> {
  assert.ok(typeof value === "object" && value !== null, "not an object");
  return Object.fromEntries(Object.entries(value));
}

export function bodyOf(init: RequestInit): Record<string, unknown> {
  assert.ok(typeof init.body === "string", "the body is not a text");
  return fieldsOf(JSON.parse(init.body));
}

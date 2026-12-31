// Reads a CSS width (px, rem, vw, calc(), min(), max(), clamp()) at a given screen width. It is measured, never handed
// to a browser, so it is read a little more freely than CSS does: `calc(100vw-2rem)` is the width it looks like.
import { ROOT_FONT_SIZE } from "./pictures.constants.ts";
import type { CssToken } from "./pictures.types.ts";

export class LayoutError extends Error {}

function tokenize(text: string): CssToken[] {
  const tokens: CssToken[] = [];
  const pattern = /\s*(?:(\d+(?:\.\d+)?|\.\d+)([a-z%]*)|([a-z][a-z-]*)(?=\()|([-+*/(),]))/giy;
  let index = 0;
  while (index < text.length) {
    pattern.lastIndex = index;
    const match = pattern.exec(text);
    if (match === null) {
      if (text.slice(index).trim() === "") {
        break;
      }
      throw new LayoutError(`"${text}" is not a width: use px, rem or vw, and calc(), min() or max().`);
    }
    index = pattern.lastIndex;
    if (match[1] !== undefined) {
      tokens.push({
        kind: "number",
        value: Number(match[1]),
        unit: (match[2] ?? "").toLowerCase(),
      });
      continue;
    }
    tokens.push({ kind: "symbol", value: (match[3] ?? match[4] ?? "").toLowerCase() });
  }
  return tokens;
}

function lengthOf(text: string, value: number, unit: string, screen: number): number {
  if (unit === "px" || unit === "") {
    return value;
  }
  if (unit === "rem" || unit === "em") {
    return value * ROOT_FONT_SIZE;
  }
  if (unit === "vw") {
    return (value * screen) / 100;
  }
  throw new LayoutError(`"${text}" uses ${unit}: a width shown is written in px, rem or vw.`);
}

// The functions read, with how many values each takes; `min()` and `max()` take any number.
const FUNCTIONS: Record<string, { count?: number; read: (values: number[]) => number }> = {
  calc: { count: 1, read: ([value = 0]) => value },
  min: { read: (values) => Math.min(...values) },
  max: { read: (values) => Math.max(...values) },
  clamp: {
    count: 3,
    read: ([lowest = 0, preferred = 0, highest = 0]) => Math.min(Math.max(preferred, lowest), highest),
  },
};

// Evaluates a CSS width at one screen width, in CSS pixels.
export function measure(text: string, screen: number): number {
  const tokens = tokenize(text);
  let position = 0;
  const peek = () => tokens[position];
  const take = (symbol: string) => {
    const token = peek();
    if (token?.kind !== "symbol" || token.value !== symbol) {
      throw new LayoutError(`"${text}" is not a width: "${symbol}" was expected.`);
    }
    position += 1;
  };

  const factor = (): number => {
    const token = peek();
    if (token === undefined) {
      throw new LayoutError(`"${text}" is not a width.`);
    }
    position += 1;
    if (token.kind === "number") {
      return lengthOf(text, token.value, token.unit, screen);
    }
    if (token.value === "-") {
      return -factor();
    }
    if (token.value === "(") {
      const value = sum();
      take(")");
      return value;
    }
    const called = FUNCTIONS[token.value];
    if (called === undefined) {
      throw new LayoutError(`"${text}" uses ${token.value}: only calc(), min(), max() and clamp() are read.`);
    }
    take("(");
    const values = [sum()];
    while (peek()?.kind === "symbol" && peek()?.value === ",") {
      position += 1;
      values.push(sum());
    }
    take(")");
    if (called.count !== undefined && values.length !== called.count) {
      throw new LayoutError(
        `"${text}" is not a width: ${token.value}() takes ${called.count === 1 ? "one value" : "three values"}.`,
      );
    }
    return called.read(values);
  };

  const product = (): number => {
    let value = factor();
    for (;;) {
      const token = peek();
      if (token?.kind !== "symbol" || (token.value !== "*" && token.value !== "/")) {
        return value;
      }
      position += 1;
      value = token.value === "*" ? value * factor() : value / factor();
    }
  };

  const sum = (): number => {
    let value = product();
    for (;;) {
      const token = peek();
      if (token?.kind !== "symbol" || (token.value !== "+" && token.value !== "-")) {
        return value;
      }
      position += 1;
      value = token.value === "+" ? value + product() : value - product();
    }
  };

  const value = sum();
  if (position !== tokens.length || !Number.isFinite(value)) {
    throw new LayoutError(`"${text}" is not a width.`);
  }
  return value;
}

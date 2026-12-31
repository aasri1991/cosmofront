import { strict as assert } from "node:assert";
import { test } from "node:test";

import { LayoutError, measure } from "../../esm/pictures/measure.js";

const SCREEN = 1000;

const reads = (cases: [text: string, expected: number][], screen = SCREEN) => {
  for (const [text, expected] of cases) {
    assert.equal(measure(text, screen), expected, text);
  }
};
const refuses = (cases: [text: string, message: string][]) => {
  for (const [text, message] of cases) {
    assert.throws(
      () => measure(text, SCREEN),
      (error) => {
        assert.ok(error instanceof LayoutError, text);
        assert.equal(error.message, message);
        return true;
      },
    );
  }
};

test("a length is read in pixels, a rem and an em being 16 of them", () => {
  reads([
    ["320px", 320],
    ["320", 320],
    ["12.5px", 12.5],
    [".5rem", 8],
    ["2rem", 32],
    ["1.5em", 24],
    ["0", 0],
  ]);
});

test("a vw follows the screen", () => {
  reads([["50vw", 200]], 400);
  reads([["50vw", 960]], 1920);
  reads([["calc(100vw - 2rem)", 368]], 400);
});

test("a product counts before a sum, and a line of the same sign is read from the left", () => {
  reads([
    ["calc(10px + 2 * 5px)", 20],
    ["calc(100px - 60px / 3)", 80],
    ["calc(100px - 20px - 30px)", 50],
    ["calc(100px / 5 / 2)", 10],
    ["calc(100px / 5 * 2)", 40],
  ]);
});

test("parentheses and a leading minus are followed", () => {
  reads([
    ["calc((10px + 2px) * 5)", 60],
    ["((40px))", 40],
    ["calc(-10px + 50px)", 40],
    ["calc(100px + -20px)", 80],
    ["calc(100px * -(1 - 2))", 100],
    ["-20px", -20],
    ["-calc(10px)", -10],
    ["calc(50px -min(10px, 20px))", 40],
    ["-max(1px, 2px)", -2],
  ]);
});

test("min, max and clamp pick among their widths", () => {
  reads([
    ["min(100vw, 42rem)", 672],
    ["min(30px, 10px, 20px)", 10],
    ["max(30px, 10px, 50vw)", 500],
    ["clamp(200px, 50vw, 400px)", 400],
    ["clamp(600px, 50vw, 800px)", 600],
    ["clamp(200px, 50vw, 800px)", 500],
  ]);
});

test("functions go inside one another", () => {
  reads([
    ["calc((min(100vw, 42rem) - 1.5rem) / 2)", 324],
    ["min(calc(100vw - 100px), max(10px, clamp(1px, 700px, 800px)))", 700],
  ]);
});

test("capitals and spaces change nothing", () => {
  reads([
    ["  CALC( 100VW  -  2REM )  ", 968],
    ["Min(10PX,20Px)", 10],
    ["calc(100vw-2rem)", 968],
  ]);
});

test("a unit other than px, rem, em and vw is refused", () => {
  refuses([
    ["50%", '"50%" uses %: a width shown is written in px, rem or vw.'],
    ["calc(100vh - 2rem)", '"calc(100vh - 2rem)" uses vh: a width shown is written in px, rem or vw.'],
  ]);
});

test("a function it does not know is refused by its name", () => {
  refuses([
    ["round(10px, 3px)", '"round(10px, 3px)" uses round: only calc(), min(), max() and clamp() are read.'],
    ["var(--column)", '"var(--column)" is not a width: use px, rem or vw, and calc(), min() or max().'],
  ]);
});

test("calc() takes one value and clamp() three, min() and max() any number", () => {
  refuses([
    ["calc(1px, 2px)", '"calc(1px, 2px)" is not a width: calc() takes one value.'],
    ["clamp(1px, 2px)", '"clamp(1px, 2px)" is not a width: clamp() takes three values.'],
    ["clamp(1px)", '"clamp(1px)" is not a width: clamp() takes three values.'],
    ["clamp(1px, 2px, 3px, 4px)", '"clamp(1px, 2px, 3px, 4px)" is not a width: clamp() takes three values.'],
    ["min(10px, calc(1px, 2px))", '"min(10px, calc(1px, 2px))" is not a width: calc() takes one value.'],
  ]);
  reads([
    ["min(10px)", 10],
    ["max(1px, 2px, 3px, 4px)", 4],
  ]);
});

test("a missing parenthesis is refused, saying which", () => {
  refuses([
    ["calc(100vw - 2rem", '"calc(100vw - 2rem" is not a width: ")" was expected.'],
    ["(10px", '"(10px" is not a width: ")" was expected.'],
  ]);
});

test("text that is no width, or goes on after one, is refused", () => {
  refuses([
    ["", '"" is not a width.'],
    ["   ", '"   " is not a width.'],
    ["10px 20px", '"10px 20px" is not a width.'],
    ["10px)", '"10px)" is not a width.'],
    ["calc(10px +)", '"calc(10px +)" uses ): only calc(), min(), max() and clamp() are read.'],
    ["calc(10px +", '"calc(10px +" is not a width.'],
    ["auto", '"auto" is not a width: use px, rem or vw, and calc(), min() or max().'],
    ["10px !", '"10px !" is not a width: use px, rem or vw, and calc(), min() or max().'],
  ]);
});

test("a width divided by zero is refused", () => {
  refuses([
    ["calc(10px / 0)", '"calc(10px / 0)" is not a width.'],
    ["calc(0px / 0)", '"calc(0px / 0)" is not a width.'],
  ]);
});

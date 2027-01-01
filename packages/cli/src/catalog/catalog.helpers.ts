import { sep } from "node:path";

import type { AppAnswer } from "../api/api.ts";
import { type JsonObject, readList, readObject, readText, readTexts } from "../json/json.ts";
import { REFUSALS } from "./catalog.constants.ts";
import type { Copy, Design, Found, Hit, Placed, PlacedFile } from "./catalog.types.ts";

export const unanswered = (app: string, status: number): string =>
  `${app} did not answer the catalog (${String(status)}). Try again in a moment.`;

export function catalogRefusal(app: string, { status, answer }: AppAnswer): string {
  return readText(answer["message"]) ?? REFUSALS[status] ?? unanswered(app, status);
}

function readHit(value: unknown): Hit[] {
  const hit = readObject(value);
  const id = readText(hit["id"]);
  if (id === undefined) return [];
  return [{ id, name: readText(hit["name"]), description: readText(hit["description"]) ?? "" }];
}

export function readFound(answer: JsonObject): Found | undefined {
  const [first] = readList(answer["answers"]);
  if (first === undefined) return undefined;
  const found = readObject(first);
  return {
    close: found["close"] === true,
    nearest: readText(found["nearest"]),
    hits: readList(found["hits"]).flatMap(readHit),
  };
}

function readFile(value: unknown): PlacedFile | undefined {
  const file = readObject(value);
  const path = readText(file["path"]);
  const content = readText(file["content"]);
  return path === undefined || content === undefined ? undefined : { path, content };
}

export function readPlaced(app: string, answer: JsonObject): Placed {
  const files = readList(answer["files"]).map((value) => {
    const file = readFile(value);
    if (file === undefined) throw new Error(unanswered(app, 200));
    return file;
  });
  return {
    name: readText(answer["name"]),
    files,
    packages: readTexts(answer["packages"]),
    exports: readTexts(answer["exports"]),
    uses: readTexts(answer["uses"]),
  };
}

const titled = ({ id, name }: Design): string => (name === undefined || name === "" ? id : `${id} (${name})`);

const designLines = (hits: Hit[]): string[] => hits.map((hit) => `- ${titled(hit)}: ${hit.description}`);

export function foundLines(found: Found | undefined): string[] {
  if (found === undefined) return ["No answer for this request."];
  if (found.close) {
    return found.hits.length === 0 ? ["The catalog holds no design of this type yet."] : designLines(found.hits);
  }
  if (found.nearest === undefined) return ["Nothing in the catalog is close, and no type is near it."];
  return [
    `Nothing in the catalog is close. The nearest type is ${found.nearest}; its designs:`,
    ...designLines(found.hits),
  ];
}

export const isInside = (folder: string, path: string): boolean => path.startsWith(`${folder}${sep}`);

export const primitivePath = (name: string): string => `src/ui/${name}/${name}.tsx`;

export function packageNames(manifest: unknown): Set<string> {
  const { dependencies, devDependencies } = readObject(manifest);
  return new Set([...Object.keys(readObject(dependencies)), ...Object.keys(readObject(devDependencies))]);
}

export const lackingPackages = (id: string, lacking: string[]): string =>
  `${id} needs ${lacking.join(", ")}, which this site does not have: add ${lacking.length === 1 ? "it" : "them"} with the site's package manager first, then run the command again.`;

export const copiedLines = ({ design, into, paths, exports, uses, missing }: Copy): string[] => [
  `Copied ${titled(design)} into ${into}:`,
  ...paths.map((path) => `- ${path}`),
  ...(exports.length === 0 ? [] : [`Its main file exports ${exports.join(", ")}.`]),
  ...(uses.length === 0
    ? []
    : [`It draws with the site's own ${uses.join(", ")}, imported from ${uses.map(primitivePath).join(", ")}.`]),
  ...(missing.length === 0 ? [] : [`The site has no ${missing.join(", ")} yet: write it first.`]),
  "Then adapt it to the site: its words into src/words/, its links to pages the site has, its pictures through Picture.",
];

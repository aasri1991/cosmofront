import { lstat, readdir, readFile, realpath } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";

import { isInside, packageNames, primitivePath } from "./catalog.helpers.ts";

async function realAncestor(path: string): Promise<string> {
  const found = await realpath(path).catch(() => undefined);
  if (found !== undefined) return found;
  const parent = dirname(path);
  return parent === path ? path : realAncestor(parent);
}

export async function emptyFolder(root: string, into: string): Promise<string> {
  const folder = resolve(root, into);
  const reached = await realAncestor(folder);
  if (!isInside(root, folder) || (reached !== root && !isInside(root, reached))) {
    throw new Error(`${into} is not a folder of the site.`);
  }
  const found = await lstat(folder).catch(() => undefined);
  if (found === undefined) return folder;
  if (!found.isDirectory()) throw new Error(`${into} is a file of the site, not a folder.`);
  if ((await readdir(folder)).length > 0) {
    throw new Error(
      `${into} already holds files: copy the design into another folder, or delete this one first when the design replaces what it holds.`,
    );
  }
  return folder;
}

export async function sitePackages(root: string): Promise<Set<string>> {
  try {
    return packageNames(JSON.parse(await readFile(join(root, "package.json"), "utf8")));
  } catch {
    return new Set();
  }
}

export async function missingPrimitives(root: string, uses: string[]): Promise<string[]> {
  const missing: string[] = [];
  for (const path of uses.map(primitivePath)) {
    const found = await lstat(join(root, path)).catch(() => undefined);
    if (found?.isFile() !== true) missing.push(path);
  }
  return missing;
}

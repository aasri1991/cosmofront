import { mkdir, writeFile } from "node:fs/promises";
import { dirname, relative, resolve } from "node:path";

import { ask } from "../api/api.ts";
import type { JsonObject } from "../json/json.ts";
import type { Machine } from "../machine/machine.types.ts";
import { heldSite, siteOfFolder, siteRoot } from "../site/site.ts";
import { CATALOG_USAGE } from "./catalog.constants.ts";
import {
  catalogRefusal,
  copiedLines,
  foundLines,
  isInside,
  lackingPackages,
  readFound,
  readPlaced,
} from "./catalog.helpers.ts";
import { emptyFolder, missingPrimitives, sitePackages } from "./catalog.utils.ts";

async function askCatalog(machine: Machine, app: string, path: string, body: JsonObject): Promise<JsonObject> {
  const held = await heldSite(machine, app, await siteOfFolder(machine));
  const answered = await ask(app, path, { ...held, ...body });
  if (answered.status !== 200) throw new Error(catalogRefusal(app, answered));
  return answered.answer;
}

async function search(machine: Machine, app: string, words: string, type: string | undefined): Promise<void> {
  if (type === undefined && words === "") throw new Error(CATALOG_USAGE);
  const request = { ...(type === undefined ? {} : { type }), ...(words === "" ? {} : { words }) };
  const answer = await askCatalog(machine, app, "/device/catalog/search", { requests: [request] });
  machine.print(foundLines(readFound(answer)).join("\n"));
}

async function add(machine: Machine, app: string, id: string | undefined, into: string | undefined): Promise<void> {
  if (id === undefined || into === undefined) throw new Error(CATALOG_USAGE);
  const root = await siteRoot(machine);
  const folder = await emptyFolder(root, into);
  const answer = await askCatalog(machine, app, `/device/catalog/designs/${encodeURIComponent(id)}`, { into });
  const placed = readPlaced(app, answer);
  const files = placed.files.map(({ path, content }) => ({ target: resolve(root, path), content }));
  if (files.some(({ target }) => !isInside(folder, target))) {
    throw new Error(`${app} placed ${id} outside ${into}: nothing was written.`);
  }
  const present = await sitePackages(root);
  const lacking = placed.packages.filter((name) => !present.has(name));
  if (lacking.length > 0) throw new Error(lackingPackages(id, lacking));
  // Checked again: the folder may have been filled while the app answered.
  await emptyFolder(root, into);
  for (const { target, content } of files) {
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, content, { flag: "wx" });
  }
  const copied = copiedLines({
    design: { id, name: placed.name },
    into,
    paths: files.map(({ target }) => relative(root, target)),
    exports: placed.exports,
    uses: placed.uses,
    missing: await missingPrimitives(root, placed.uses),
  });
  machine.print(copied.join("\n"));
}

export async function catalog(
  machine: Machine,
  app: string,
  [action, ...rest]: string[],
  type: string | undefined,
): Promise<void> {
  if (action === "search") return search(machine, app, rest.join(" ").trim(), type);
  if (action === "add") return add(machine, app, rest[0], rest[1]);
  throw new Error(CATALOG_USAGE);
}

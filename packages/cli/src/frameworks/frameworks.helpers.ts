import { type JsonObject, readObject } from "../json/json.ts";
import { FRAMEWORKS } from "./frameworks.constants.ts";
import type { Framework } from "./frameworks.types.ts";

export const FRAMEWORK_IDS = FRAMEWORKS.map(({ id }) => id).join(", ");

export const FRAMEWORK_NAMES = FRAMEWORKS.map(({ name }) => name).join(", ");

export const frameworkNamed = (id: string): Framework | undefined =>
  FRAMEWORKS.find((framework) => framework.id === id.trim().toLowerCase());

// The one framework a package.json lists; none when it lists no known one, or more than one.
export function frameworkIn(manifest: JsonObject): Framework | undefined {
  const listed = { ...readObject(manifest["dependencies"]), ...readObject(manifest["devDependencies"]) };
  const found = FRAMEWORKS.filter(({ packages }) => packages.some((name) => name in listed));
  return found.length === 1 ? found[0] : undefined;
}

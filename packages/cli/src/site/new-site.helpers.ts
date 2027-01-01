import type { AppAnswer } from "../api/api.ts";
import { readObject, readText } from "../json/json.ts";
import { isSiteName } from "./site.helpers.ts";
import { NEW_SITE_REFUSALS } from "./new-site.constants.ts";
import type { NewSite } from "./new-site.types.ts";

const notCreated = (app: string, status: number): string =>
  `${app} did not create the site (${String(status)}). Try again in a moment.`;

export function readNewSite(app: string, { status, answer }: AppAnswer): NewSite {
  if (status !== 201) throw new Error(NEW_SITE_REFUSALS[status] ?? notCreated(app, status));
  const site = readObject(answer["site"]);
  const name = readText(site["name"]);
  const slug = readText(site["slug"]);
  const editor = readText(site["editor"]);
  // The repository's name becomes a folder and a part of a git address: only a site's name is taken for one.
  if (name === undefined || !isSiteName(slug) || editor === undefined) throw new Error(notCreated(app, status));
  return { name, slug, editor };
}

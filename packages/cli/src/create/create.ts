import { cloneSite, folderTaken } from "../clone/clone.ts";
import { FRAMEWORKS } from "../frameworks/frameworks.constants.ts";
import { FRAMEWORK_IDS, frameworkNamed } from "../frameworks/frameworks.helpers.ts";
import type { Framework } from "../frameworks/frameworks.types.ts";
import type { Machine } from "../machine/machine.types.ts";
import { askChoice, askText } from "../prompt/prompt.ts";
import { COMMAND } from "../settings/settings.constants.ts";
import { startSite } from "../site/new-site.ts";
import { CREATE_EXAMPLE } from "./create.constants.ts";

async function nameOf(machine: Machine, given: string | undefined): Promise<string> {
  const name = given?.trim() ?? "";
  if (name !== "") return name;
  if (!machine.interactive) throw new Error(`Name the site: ${CREATE_EXAMPLE}`);
  return askText(machine, "Site name");
}

async function frameworkOf(machine: Machine, given: string | undefined): Promise<Framework> {
  if (given !== undefined) {
    const named = frameworkNamed(given);
    if (named === undefined) throw new Error(`${given} is not a framework a site starts with: ${FRAMEWORK_IDS}.`);
    return named;
  }
  if (!machine.interactive) throw new Error(`Name the framework (${FRAMEWORK_IDS}): ${CREATE_EXAMPLE}`);
  return askChoice(machine, "Framework", FRAMEWORKS);
}

// A new site, then its clone like any other site's. Its repository keeps the name the app gives it.
export async function create(
  machine: Machine,
  app: string,
  givenName: string | undefined,
  givenFramework: string | undefined,
): Promise<void> {
  const name = await nameOf(machine, givenName);
  const framework = await frameworkOf(machine, givenFramework);
  const { gitUrl, site } = await startSite(machine, app, name, framework);
  if (folderTaken(machine, site.slug)) {
    throw new Error(
      `A folder named ${site.slug} is already here: run npx ${COMMAND} clone ${site.slug} from another folder.`,
    );
  }
  await cloneSite(machine, gitUrl, site.slug);
}

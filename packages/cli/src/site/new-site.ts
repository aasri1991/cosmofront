import { ask } from "../api/api.ts";
import type { Framework } from "../frameworks/frameworks.types.ts";
import type { Machine } from "../machine/machine.types.ts";
import { readNewSite } from "./new-site.helpers.ts";
import type { StartedSite } from "./new-site.types.ts";
import { heldAccount } from "./site.ts";

// A new site of the account, started from the framework's boilerplate without a request to the assistant.
export async function startSite(
  machine: Machine,
  app: string,
  name: string,
  framework: Framework,
): Promise<StartedSite> {
  const { gitUrl, account, login, token } = await heldAccount(machine, app);
  const answered = await ask(app, "/device/sites", { account, login, token, name, boilerplate: framework.id });
  const site = readNewSite(app, answered);
  machine.print(`Created "${site.name}" on ${framework.name}. Its repository is named ${site.slug}.`);
  machine.print(`Its editor: ${site.editor}`);
  return { gitUrl, site };
}

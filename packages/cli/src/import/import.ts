import { basename } from "node:path";

import { signedIn } from "../account/account.ts";
import { frameworkIn } from "../frameworks/frameworks.helpers.ts";
import type { Machine } from "../machine/machine.types.ts";
import { managerOf } from "../managers/managers.helpers.ts";
import { askText } from "../prompt/prompt.ts";
import { DRAFT_BRANCH } from "../settings/settings.constants.ts";
import { TYPED } from "../settings/settings.ts";
import { startSite } from "../site/new-site.ts";
import type { NewSite } from "../site/new-site.types.ts";
import { CLONE_REMOTE, SITE_REMOTE } from "../site/site.constants.ts";
import { IMPORT_BRANCH } from "./import.constants.ts";
import {
  importedLines,
  lackingScripts,
  missingScripts,
  noFramework,
  uncommittedCount,
  uncommittedNote,
} from "./import.helpers.ts";
import type { Project } from "./import.types.ts";
import { committedManifest, committedRootNames, gitIn, lastLine, projectRoot, succeeds } from "./import.utils.ts";

// Everything that can refuse the project is read before a site is made for it.
async function readProject(machine: Machine, app: string, folder: string): Promise<Project> {
  const root = await projectRoot(machine, folder);
  if (!(await succeeds(machine, root, ["rev-parse", "--verify", "--quiet", "HEAD^{commit}"]))) {
    throw new Error(`${root} holds no commit yet: commit the project, then import it.`);
  }
  const known = await gitIn(machine, root, ["remote", "get-url", SITE_REMOTE]);
  if (known.code === 0) {
    throw new Error(
      `${root} was imported before: its remote ${SITE_REMOTE} is ${known.stdout.trim()}. Run ${TYPED} dev there, or remove that remote to import the project as another site.`,
    );
  }
  if (await succeeds(machine, root, ["show-ref", "--verify", "--quiet", `refs/heads/${IMPORT_BRANCH}`])) {
    throw new Error(`${root} already has a branch named ${IMPORT_BRANCH}: rename or delete it, then import again.`);
  }
  const manifest = await committedManifest(machine, root);
  if (manifest === undefined) throw new Error(`${root} has no package.json at its root, in its last commit.`);
  const framework = frameworkIn(manifest);
  if (framework === undefined) throw new Error(noFramework(root));
  const missing = missingScripts(manifest);
  if (missing.length > 0) throw new Error(lackingScripts(root, missing, app));
  const manager = managerOf(root, await committedRootNames(machine, root));
  const status = await gitIn(machine, root, ["status", "--porcelain"]);
  return { root, framework, manager, uncommitted: uncommittedCount(status.stdout) };
}

async function refuseSiteClone(machine: Machine, app: string, root: string): Promise<void> {
  const { gitUrl } = await signedIn(machine, app);
  const origin = await gitIn(machine, root, ["remote", "get-url", CLONE_REMOTE]);
  if (origin.code === 0 && origin.stdout.trim().startsWith(`${gitUrl}/`)) {
    throw new Error(`${root} is already the clone of a site (${origin.stdout.trim()}): there is nothing to import.`);
  }
}

// The project's last commit becomes one commit after the site's draft, which the platform can merge: a branch with
// a history of its own is refused there. Nothing of the folder's files changes.
async function bring(machine: Machine, root: string, repository: string, site: NewSite): Promise<void> {
  const step = async (doing: string, args: string[], inherit = false): Promise<string> => {
    const ran = await gitIn(machine, root, args, inherit);
    if (ran.code === 0) return ran.stdout.trim();
    const why = inherit ? "git said why above" : lastLine(ran);
    throw new Error(`${site.slug} was created, but git could not ${doing} (${why}). Its repository: ${repository}`);
  };
  await step("add the site's repository as a remote", ["remote", "add", SITE_REMOTE, repository]);
  try {
    await step("fetch the site's draft", ["fetch", SITE_REMOTE, DRAFT_BRANCH], true);
    const draft = `refs/remotes/${SITE_REMOTE}/${DRAFT_BRANCH}`;
    const commit = await step("write the project's commit", [
      "commit-tree",
      "HEAD^{tree}",
      "-p",
      draft,
      "-m",
      `Import ${site.name}`,
    ]);
    await step("make the branch", ["branch", IMPORT_BRANCH, commit]);
    await step("push the branch", ["push", "--set-upstream", SITE_REMOTE, IMPORT_BRANCH], true);
  } catch (error) {
    // The folder is left as it was found.
    await gitIn(machine, root, ["branch", "-D", IMPORT_BRANCH]);
    await gitIn(machine, root, ["remote", "remove", SITE_REMOTE]);
    throw error;
  }
  // Same files as the branch the folder was on: what is not committed stays in place.
  await step(`switch to ${IMPORT_BRANCH}; run git switch ${IMPORT_BRANCH} yourself`, ["switch", IMPORT_BRANCH]);
}

async function nameOf(machine: Machine, given: string | undefined, proposed: string): Promise<string> {
  const name = given?.trim() ?? "";
  if (name !== "") return name;
  return machine.interactive ? askText(machine, "Site name", proposed) : proposed;
}

// A project of this computer becomes a new site of the account, which starts from its framework's boilerplate and
// receives the project as a branch to merge.
export async function importProject(
  machine: Machine,
  app: string,
  folder: string | undefined,
  givenName: string | undefined,
): Promise<void> {
  const project = await readProject(machine, app, folder ?? ".");
  await refuseSiteClone(machine, app, project.root);
  if (project.uncommitted > 0) machine.print(uncommittedNote(project.uncommitted));
  const name = await nameOf(machine, givenName, basename(project.root));
  const { gitUrl, site } = await startSite(machine, app, name, project.framework);
  await bring(machine, project.root, `${gitUrl}/${site.slug}.git`, site);
  machine.print(importedLines({ app, slug: site.slug, manager: project.manager }).join("\n"));
}

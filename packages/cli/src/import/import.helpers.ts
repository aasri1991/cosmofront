import { devLine } from "../clone/clone.helpers.ts";
import { FRAMEWORK_NAMES } from "../frameworks/frameworks.helpers.ts";
import { type JsonObject, readObject, readText } from "../json/json.ts";
import { SITE_REMOTE } from "../site/site.constants.ts";
import { IMPORT_BRANCH, REQUIRED_SCRIPTS } from "./import.constants.ts";
import type { Imported } from "./import.types.ts";

export const requirementsPage = (app: string): string => `${app}/docs/build-and-runtime#keep`;

export function missingScripts(manifest: JsonObject): string[] {
  const scripts = readObject(manifest["scripts"]);
  return REQUIRED_SCRIPTS.filter((name) => (readText(scripts[name]) ?? "").trim() === "");
}

export const noFramework = (root: string): string =>
  `${root}'s package.json lists no framework Cosmofront runs, or more than one: ${FRAMEWORK_NAMES}.`;

export const lackingScripts = (root: string, missing: string[], app: string): string =>
  `${root}'s package.json has no ${missing.join(", ")} script: the platform runs build at each publication, lint and typecheck at each merge. See ${requirementsPage(app)}`;

// What git status prints, one line per file that differs from the last commit.
export const uncommittedCount = (status: string): number => status.split("\n").filter((line) => line !== "").length;

export const uncommittedNote = (count: number): string =>
  `${String(count)} ${count === 1 ? "file differs" : "files differ"} from the last commit: only what is committed is brought.`;

export const importedLines = ({ app, slug, manager }: Imported): string[] => [
  "",
  `${slug} holds your project on the branch ${IMPORT_BRANCH}, and this folder is now on it. Next:`,
  devLine(manager),
  `Then merge ${IMPORT_BRANCH} into the draft from the site's Developer settings: the merge runs the project's lint and typecheck, and says what it refuses. Publishing stays in the editor.`,
  `What the platform asks of a project: ${requirementsPage(app)}`,
  `Your other branches and remotes are as they were. The site's repository is the remote named ${SITE_REMOTE}.`,
];

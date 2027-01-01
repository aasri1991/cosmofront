import type { Manager } from "../managers/managers.types.ts";
import { TYPED } from "../settings/settings.ts";

export const MERGE_THEN_PUBLISH =
  "Then merge the branch into the draft from the site's Developer settings. Publishing stays in the editor.";

export const devLine = (manager: Manager): string => `  ${TYPED} dev      (${manager.dev}, with the draft's settings)`;

export const readyLines = (site: string, manager: Manager): string[] => [
  "",
  `${site} is ready, on its draft. Next:`,
  `  cd ${site}`,
  devLine(manager),
  "  git switch -c my-change",
  "  git push -u origin my-change",
  MERGE_THEN_PUBLISH,
];

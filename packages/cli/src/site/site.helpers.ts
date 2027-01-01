import { SITE_NAME } from "../settings/settings.constants.ts";

export const isSiteName = (name: string | undefined): name is string => name !== undefined && SITE_NAME.test(name);

export function siteNameIn(remote: string): string | undefined {
  const name = remote
    .split("/")
    .at(-1)
    ?.replace(/\.git$/, "");
  return isSiteName(name) ? name : undefined;
}

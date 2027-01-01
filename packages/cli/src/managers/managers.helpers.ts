import { DEFAULT_RUNNER, MANAGERS } from "./managers.constants.ts";
import type { Manager } from "./managers.types.ts";

export function managerOf(folder: string, fileNames: readonly string[]): Manager {
  const found = MANAGERS.filter(({ lockfile }) => fileNames.includes(lockfile));
  const [manager] = found;
  if (manager === undefined || found.length > 1) {
    const held = manager === undefined ? "no lockfile" : found.map(({ lockfile }) => lockfile).join(" and ");
    throw new Error(`${folder} holds ${held}: the site's packages cannot be installed until it holds exactly one.`);
  }
  return manager;
}

// A package manager names itself first in the user agent it hands to what it starts: `pnpm/12.23.0 npm/? node/…`.
export function runnerOf(userAgent: string | undefined): string {
  const [name] = (userAgent ?? "").split("/");
  return MANAGERS.find((manager) => manager.name === name)?.runner ?? DEFAULT_RUNNER;
}

export const installCommand = ({ name, install }: Manager): string => `${name} ${install.join(" ")}`;

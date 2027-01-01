import { MANAGERS } from "./managers.constants.ts";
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

export const installCommand = ({ name, install }: Manager): string => `${name} ${install.join(" ")}`;
